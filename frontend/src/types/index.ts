export interface College {
  id: number;
  name: string;
  city: string;
  state: string;
  deliveryLocations: string[];
}

export interface Student {
  id: number;
  name: string;
  email: string;
  collegeId: number;
  collegeName: string;
  deliveryLocations: string[];
  department: string;
  yearOfStudy: string;
  role: 'STUDENT' | 'ADMIN';
  rewardPoints: number;
  totalMoneySaved: number;
  referralCode: string;
  isDemoAccount: boolean;
  avatarColor: string;
}

export interface AuthResponse {
  token: string;
  student: Student;
  isDemoAuth: boolean;
  authNotice: string;
}

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisines: string[];
  imageUrl: string;
  rating: number;
  reviewCount: number;
  deliveryTimeMins: number;
  priceRange: string;
  avgCostForOne: number;
  pureVeg: boolean;
  open: boolean;
  demoSourceLabel: string;
  deliveryFee: number;
  platformFee: number;
  taxFlat: number;
}

export interface MenuItem {
  id: number;
  restaurantId: number;
  restaurantName: string;
  name: string;
  description: string;
  category: string;
  price: number;
  isVeg: boolean;
  imageUrl: string;
  isPopular: boolean;
  isAvailable: boolean;
  tags: string;
  rating: number;
  deliveryTimeMins: number;
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  minOrderValue: number;
  discountAmount: number;
  minMembers: number;
  autoTier: boolean;
  demoOffer: boolean;
  active: boolean;
}

export interface GroupMember {
  id: number;
  studentId: number;
  name: string;
  email: string;
  department: string;
  yearOfStudy: string;
  avatarColor: string;
  isHost: boolean;
  paymentConfirmed: boolean;
  paymentMethod?: string | null;
  joinedAt: string;
  paidAt?: string | null;
}

export interface GroupOrder {
  id: number;
  groupName: string;
  inviteCode: string;
  shareLink: string;
  host: Student;
  college: College;
  restaurant: Restaurant;
  deliveryLocation: string;
  maxMembers: number;
  minOrderValue: number;
  appliedCouponCode?: string | null;
  deadlineAt: string;
  status: 'WAITING_FOR_MEMBERS' | 'ORDERING_IN_PROGRESS' | 'PAYMENT_PENDING' | 'ORDER_PLACED' | 'DELIVERED' | 'CANCELLED';
  members: GroupMember[];
  memberCount: number;
  itemCount: number;
  cartSubtotal: number;
  createdAt: string;
}

export interface CartItem {
  id: number;
  groupOrderId: number;
  studentId: number;
  studentName: string;
  studentAvatarColor: string;
  menuItemId: number;
  itemName: string;
  category: string;
  imageUrl: string;
  isVeg: boolean;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  note?: string | null;
}

export interface StudentCartGroup {
  studentId: number;
  studentName: string;
  avatarColor: string;
  paymentConfirmed: boolean;
  items: CartItem[];
  studentSubtotal: number;
}

export interface GroupCartResponse {
  groupOrderId: number;
  subtotal: number;
  totalItems: number;
  items: CartItem[];
  byStudent: StudentCartGroup[];
}

export interface DiscountProgress {
  appliedDiscount: number;
  appliedRuleCode?: string | null;
  appliedRuleTitle?: string | null;
  appliedRuleDescription?: string | null;
  nextTierTarget: number;
  nextTierDiscount: number;
  amountToNextTier: number;
  progressPercent: number;
  progressMessage: string;
  availableOffers: Coupon[];
  isDemoOffer: boolean;
}

export interface StudentSplit {
  studentId: number;
  studentName: string;
  avatarColor: string;
  paymentConfirmed: boolean;
  paymentMethod?: string | null;
  items: CartItem[];
  foodSubtotal: number;
  sharedCharges: number;
  discountShare: number;
  finalPayable: number;
  sharePercent: number;
}

export interface BillSplitResponse {
  groupOrderId: number;
  groupName: string;
  restaurantName: string;
  foodSubtotal: number;
  deliveryFee: number;
  platformFee: number;
  taxes: number;
  totalSharedCharges: number;
  groupDiscount: number;
  finalGroupBill: number;
  sumOfIndividualPayables: number;
  exactMatchVerified: boolean;
  allocationMethod: string;
  discountProgress: DiscountProgress;
  splits: StudentSplit[];
}

export interface OrderItem {
  id: number;
  studentId: number;
  studentName: string;
  menuItemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  shareOfCharges: number;
  shareOfDiscount: number;
  finalPayable: number;
}

export interface PaymentRecord {
  id: number;
  studentId: number;
  studentName: string;
  foodSubtotal: number;
  sharedCharges: number;
  discountShare: number;
  finalAmount: number;
  status: string;
  method: string;
  referenceId: string;
  paidAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  groupOrderId: number;
  groupName: string;
  restaurantName: string;
  restaurantImageUrl: string;
  collegeName: string;
  deliveryLocation: string;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  taxes: number;
  discountAmount: number;
  appliedCouponCode?: string | null;
  finalTotal: number;
  trackingStage: string;
  trackingUpdatedAt: string;
  isSimulated: boolean;
  createdAt: string;
  items: OrderItem[];
  payments: PaymentRecord[];
}

export interface TrackingStep {
  stage: string;
  label: string;
  description: string;
  completed: boolean;
  current: boolean;
}

export interface OrderTrackingResponse {
  orderId: number;
  orderNumber: string;
  groupName: string;
  restaurantName: string;
  deliveryLocation: string;
  currentStage: string;
  updatedAt: string;
  isSimulated: boolean;
  simulationNotice: string;
  steps: TrackingStep[];
}

export interface RewardHistory {
  id: number;
  code: string;
  title: string;
  description: string;
  points: number;
  rewardType: string;
  isSimulated: boolean;
  awardedAt: string;
}

export interface AchievementBadge {
  code: string;
  title: string;
  description: string;
  points: number;
  unlocked: boolean;
}

export interface RewardsSummary {
  studentId: number;
  studentName: string;
  totalPoints: number;
  totalMoneySaved: number;
  referralCode: string;
  completedGroupOrders: number;
  achievements: AchievementBadge[];
  studentOffers: Coupon[];
  history: RewardHistory[];
  isSimulated: boolean;
}

export interface IntegrationStatus {
  mode: string;
  mcpConnected: boolean;
  adapterName: string;
  statusMessage: string;
  availableCapabilities: string[];
  lastOperation: string;
  lastOperationAt: string;
  simulatedOrdersOnly: boolean;
}

export interface AiRecommendationItem {
  id: number;
  name: string;
  restaurantId: number;
  restaurantName: string;
  category: string;
  price: number;
  isVeg: boolean;
  rating: number;
  deliveryTimeMins: number;
  imageUrl: string;
  matchScore: number;
  reason: string;
}

export interface AiCombo {
  title: string;
  restaurantId: number;
  restaurantName: string;
  items: { id: number; name: string; price: number; isVeg: boolean }[];
  totalCost: number;
  remainingBudget: number;
  savingsTip: string;
  reason: string;
}

export interface AiResponse {
  engine: string;
  source?: string;
  isLlmEnhanced: boolean;
  budget: number;
  dietPreference: string;
  cuisine: string;
  summary: string;
  topItems: AiRecommendationItem[];
  bestCombos: AiCombo[];
  disclaimer: string;
}

export interface AnalyticsData {
  totalStudents: number;
  totalGroupOrders: number;
  totalTransactions: number;
  totalOrderVolume: number;
  avgGroupOrderValue: number;
  totalSimulatedSavings: number;
  popularRestaurants: { name: string; orders: number; revenue: number }[];
  popularItems: { name: string; quantity: number }[];
  categoryMix: { name: string; value: number }[];
  ordersTrend: { day: string; orders: number; savings: number }[];
  collegeBreakdown: { college: string; orders: number }[];
  isDemoData: boolean;
  disclaimer: string;
}
