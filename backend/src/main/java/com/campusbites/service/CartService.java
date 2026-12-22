package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.exception.ApiException;
import com.campusbites.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class CartService {
    private final CartItemRepository cartItemRepository;
    private final GroupOrderRepository groupOrderRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final MenuItemRepository menuItemRepository;
    private final StudentRepository studentRepository;

    public CartService(
            CartItemRepository cartItemRepository,
            GroupOrderRepository groupOrderRepository,
            GroupMemberRepository groupMemberRepository,
            MenuItemRepository menuItemRepository,
            StudentRepository studentRepository
    ) {
        this.cartItemRepository = cartItemRepository;
        this.groupOrderRepository = groupOrderRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.menuItemRepository = menuItemRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public GroupCartResponse addItem(Long groupId, AddCartItemRequest req, Student caller) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Group order not found."));
        if (group.getStatus() == Enums.GroupStatus.ORDER_PLACED || group.getStatus() == Enums.GroupStatus.DELIVERED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot modify cart after the group order is placed.");
        }

        // Allow actingStudentId strictly for demo accounts during hackathon live demo switching
        Student target = caller;
        if (req.actingStudentId() != null && !req.actingStudentId().equals(caller.getId())) {
            Student candidate = studentRepository.findById(req.actingStudentId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found."));
            if (!candidate.isDemoAccount()) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You cannot add items on behalf of another real student.");
            }
            target = candidate;
        }

        MenuItem menuItem = menuItemRepository.findById(req.menuItemId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Menu item not found."));

        // Ensure target is a member of the group
        if (groupMemberRepository.findByGroupOrderIdAndStudentId(groupId, target.getId()).isEmpty()) {
            groupMemberRepository.save(new GroupMember(group, target));
        }

        int qty = req.quantity() != null ? req.quantity() : 1;
        Optional<CartItem> existing = cartItemRepository
                .findByGroupOrderIdAndStudentIdAndMenuItemId(groupId, target.getId(), menuItem.getId());

        if (existing.isPresent()) {
            CartItem ci = existing.get();
            ci.setQuantity(ci.getQuantity() + qty);
            if (req.note() != null) ci.setNote(req.note());
            cartItemRepository.save(ci);
        } else {
            CartItem ci = new CartItem();
            ci.setGroupOrder(group);
            ci.setStudent(target);
            ci.setMenuItem(menuItem);
            ci.setQuantity(qty);
            ci.setUnitPrice(menuItem.getPrice());
            ci.setNote(req.note());
            cartItemRepository.save(ci);
        }

        if (group.getStatus() == Enums.GroupStatus.WAITING_FOR_MEMBERS) {
            group.setStatus(Enums.GroupStatus.ORDERING_IN_PROGRESS);
            groupOrderRepository.save(group);
        }
        return getGroupCart(groupId);
    }

    @Transactional
    public GroupCartResponse updateItem(Long cartItemId, UpdateCartItemRequest req, Student caller) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found."));
        verifyOwnership(item, caller);
        item.setQuantity(req.quantity());
        if (req.note() != null) item.setNote(req.note());
        cartItemRepository.save(item);
        return getGroupCart(item.getGroupOrder().getId());
    }

    @Transactional
    public GroupCartResponse deleteItem(Long cartItemId, Student caller) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found."));
        verifyOwnership(item, caller);
        Long groupId = item.getGroupOrder().getId();
        cartItemRepository.delete(item);
        return getGroupCart(groupId);
    }

    private void verifyOwnership(CartItem item, Student caller) {
        if (!item.getStudent().getId().equals(caller.getId())) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Cart protection: You can only edit or remove items added by yourself (" + item.getStudent().getName() + " owns this item)."
            );
        }
    }

    public GroupCartResponse getGroupCart(Long groupId) {
        List<CartItem> items = cartItemRepository.findByGroupOrderIdOrderByCreatedAtAsc(groupId);
        List<GroupMember> members = groupMemberRepository.findByGroupOrderIdOrderByJoinedAtAsc(groupId);
        Map<Long, GroupMember> memberMap = new HashMap<>();
        for (GroupMember m : members) memberMap.put(m.getStudent().getId(), m);

        BigDecimal subtotal = BigDecimal.ZERO;
        int totalQty = 0;
        Map<Long, List<CartItemDto>> byStudentMap = new LinkedHashMap<>();
        Map<Long, Student> studentMap = new HashMap<>();

        List<CartItemDto> itemDtos = new ArrayList<>();
        for (CartItem ci : items) {
            CartItemDto dto = CartItemDto.from(ci);
            itemDtos.add(dto);
            subtotal = subtotal.add(ci.getLineTotal());
            totalQty += ci.getQuantity();
            byStudentMap.computeIfAbsent(ci.getStudent().getId(), k -> new ArrayList<>()).add(dto);
            studentMap.put(ci.getStudent().getId(), ci.getStudent());
        }

        List<StudentCartGroupDto> byStudent = new ArrayList<>();
        for (Map.Entry<Long, List<CartItemDto>> e : byStudentMap.entrySet()) {
            Student s = studentMap.get(e.getKey());
            GroupMember gm = memberMap.get(e.getKey());
            BigDecimal st = e.getValue().stream().map(CartItemDto::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
            byStudent.add(new StudentCartGroupDto(
                    s.getId(), s.getName(), s.getAvatarColor(),
                    gm != null && gm.isPaymentConfirmed(),
                    e.getValue(), st
            ));
        }

        return new GroupCartResponse(groupId, subtotal, totalQty, itemDtos, byStudent);
    }
}
