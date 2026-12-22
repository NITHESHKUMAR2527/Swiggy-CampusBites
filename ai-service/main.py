"""
Swiggy CampusBites - SmartBite AI Recommendation Microservice (FastAPI)

Provides genuine, deterministic budget-aware meal & combo recommendations
computed from live restaurant/menu data passed by the Spring Boot backend
(or falls back to the synchronized CampusBites demo catalog when called standalone).

Optional LLM pitch enrichment:
If GEMINI_API_KEY is configured in the environment, the service uses the
official google-genai SDK to craft a natural summary note. Otherwise, it
transparently uses the rule-based engine with ZERO faked LLM responses.
"""

from __future__ import annotations

import os
from typing import Any, List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="CampusBites SmartBite AI Service",
    description="Budget-aware food and combo recommendation engine for college students.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MenuItemInput(BaseModel):
    id: int
    restaurantId: int
    restaurantName: str
    name: str
    description: Optional[str] = ""
    category: str
    price: float
    isVeg: bool = True
    isPopular: bool = False
    rating: float = 4.2
    deliveryTimeMins: int = 25
    imageUrl: Optional[str] = None
    tags: Optional[str] = ""


class RecommendationRequest(BaseModel):
    budget: float = Field(..., gt=0, le=5000, description="Student individual budget in INR")
    dietPreference: str = Field(default="ANY", description="VEG, NON_VEG, or ANY")
    cuisine: str = Field(default="ALL", description="Cuisine/category preference or ALL")
    mealStyle: str = Field(default="BALANCED", description="SOLO, COMBO, LIGHT, or BALANCED")
    menuItems: Optional[List[MenuItemInput]] = None


class RecommendationItem(BaseModel):
    id: int
    name: str
    restaurantId: int
    restaurantName: str
    category: str
    price: float
    isVeg: bool
    rating: float
    deliveryTimeMins: int
    imageUrl: Optional[str] = None
    matchScore: int
    reason: str


class ComboRecommendation(BaseModel):
    title: str
    restaurantId: int
    restaurantName: str
    items: List[dict[str, Any]]
    totalCost: float
    remainingBudget: float
    savingsTip: str
    reason: str


class RecommendationResponse(BaseModel):
    engine: str
    isLlmEnhanced: bool
    budget: float
    dietPreference: str
    cuisine: str
    summary: str
    topItems: List[RecommendationItem]
    bestCombos: List[ComboRecommendation]
    disclaimer: str


FALLBACK_CATALOG: List[MenuItemInput] = [
    MenuItemInput(id=1, restaurantId=1, restaurantName="Campus Food Hub", name="Chicken Burger", description="Crispy spiced chicken patty with cheddar cheese.", category="Burgers", price=120, isVeg=False, isPopular=True, rating=4.5, deliveryTimeMins=22, imageUrl="/images/chicken-burger.jpg", tags="bestseller,filling,spicy"),
    MenuItemInput(id=2, restaurantId=1, restaurantName="Campus Food Hub", name="Veg Pizza", description="7-inch cheesy crust with corn, capsicum & olives.", category="Pizza", price=150, isVeg=True, isPopular=True, rating=4.5, deliveryTimeMins=22, imageUrl="/images/veg-pizza.jpg", tags="bestseller,shareable,cheesy"),
    MenuItemInput(id=3, restaurantId=1, restaurantName="Campus Food Hub", name="Chicken Fried Rice", description="Wok-tossed rice with chicken & veggies.", category="Snacks", price=140, isVeg=False, isPopular=True, rating=4.5, deliveryTimeMins=22, imageUrl="/images/fried-rice.jpg", tags="filling,combo,spicy"),
    MenuItemInput(id=4, restaurantId=1, restaurantName="Campus Food Hub", name="Paneer Roll", description="Smoky tandoori paneer in flaky paratha.", category="North Indian", price=100, isVeg=True, isPopular=True, rating=4.5, deliveryTimeMins=22, imageUrl="/images/paneer-roll.jpg", tags="quick,budget,protein"),
    MenuItemInput(id=5, restaurantId=1, restaurantName="Campus Food Hub", name="French Fries", description="Golden salted masala crinkle fries.", category="Snacks", price=70, isVeg=True, isPopular=True, rating=4.5, deliveryTimeMins=22, imageUrl="/images/paneer-roll.jpg", tags="side,budget,crunchy"),
    MenuItemInput(id=6, restaurantId=1, restaurantName="Campus Food Hub", name="Classic Cold Coffee", description="Chilled creamy cold coffee.", category="Beverages", price=65, isVeg=True, isPopular=False, rating=4.5, deliveryTimeMins=22, imageUrl="/images/beverages.jpg", tags="drink,chilled,budget"),
    MenuItemInput(id=9, restaurantId=2, restaurantName="Madras Dosa Corner", name="Masala Dosa", description="Golden crisp dosa with potato masala & chutneys.", category="South Indian", price=75, isVeg=True, isPopular=True, rating=4.6, deliveryTimeMins=18, imageUrl="/images/south-indian.jpg", tags="breakfast,budget,classic"),
    MenuItemInput(id=11, restaurantId=2, restaurantName="Madras Dosa Corner", name="Idli Vada Combo", description="2 idlis + 1 medu vada with sambar.", category="South Indian", price=60, isVeg=True, isPopular=True, rating=4.6, deliveryTimeMins=18, imageUrl="/images/south-indian.jpg", tags="light,budget,quick"),
    MenuItemInput(id=12, restaurantId=2, restaurantName="Madras Dosa Corner", name="Filter Coffee", description="Authentic South Indian filter coffee.", category="Beverages", price=35, isVeg=True, isPopular=True, rating=4.6, deliveryTimeMins=18, imageUrl="/images/beverages.jpg", tags="drink,hot,budget"),
    MenuItemInput(id=13, restaurantId=2, restaurantName="Madras Dosa Corner", name="Chicken Kothu Parotta", description="Shredded parotta tossed with spiced chicken & egg.", category="South Indian", price=130, isVeg=False, isPopular=True, rating=4.6, deliveryTimeMins=18, imageUrl="/images/south-indian.jpg", tags="filling,spicy,bestseller"),
    MenuItemInput(id=14, restaurantId=2, restaurantName="Madras Dosa Corner", name="Egg Dosa", description="Crispy dosa layered with spiced egg & pepper.", category="South Indian", price=85, isVeg=False, isPopular=False, rating=4.6, deliveryTimeMins=18, imageUrl="/images/south-indian.jpg", tags="protein,budget"),
    MenuItemInput(id=15, restaurantId=3, restaurantName="Nizam Spice Biryani", name="Hyderabadi Chicken Biryani", description="Layered saffron basmati rice & chicken.", category="Biryani", price=165, isVeg=False, isPopular=True, rating=4.4, deliveryTimeMins=28, imageUrl="/images/biryani.jpg", tags="bestseller,spicy,filling"),
    MenuItemInput(id=16, restaurantId=3, restaurantName="Nizam Spice Biryani", name="Egg Biryani", description="Spiced biryani with 2 masala eggs.", category="Biryani", price=120, isVeg=False, isPopular=False, rating=4.4, deliveryTimeMins=28, imageUrl="/images/biryani.jpg", tags="budget,protein"),
    MenuItemInput(id=18, restaurantId=3, restaurantName="Nizam Spice Biryani", name="Veg Dum Biryani", description="Slow-cooked veg saffron biryani.", category="Biryani", price=115, isVeg=True, isPopular=False, rating=4.4, deliveryTimeMins=28, imageUrl="/images/biryani.jpg", tags="budget,comfort"),
    MenuItemInput(id=28, restaurantId=6, restaurantName="Chai & Chill Cafe", name="Masala Chai (2 Cups)", description="Cardamom-ginger tea brewed fresh.", category="Beverages", price=40, isVeg=True, isPopular=True, rating=4.7, deliveryTimeMins=15, imageUrl="/images/beverages.jpg", tags="hot,budget,group"),
]


def _normalize(value: Optional[str]) -> str:
    return (value or "").strip().upper()


def _matches_diet(item: MenuItemInput, diet: str) -> bool:
    if diet == "VEG":
        return item.isVeg
    if diet == "NON_VEG":
        return not item.isVeg
    return True


def _score_item(item: MenuItemInput, budget: float, diet: str, cuisine: str, meal_style: str) -> tuple[int, str]:
    score = 50
    reasons: List[str] = []

    ratio = item.price / budget
    if 0.65 <= ratio <= 0.98:
        score += 22
        reasons.append(f"Optimal budget fit (₹{item.price:.0f} uses {int(ratio * 100)}% of your ₹{budget:.0f} budget)")
    elif 0.40 <= ratio < 0.65:
        score += 18
        reasons.append(f"Value pick leaving ₹{budget - item.price:.0f} headroom for a drink or side")
    elif ratio < 0.40:
        score += 12
        reasons.append(f"Super pocket-friendly at ₹{item.price:.0f}")
    else:
        score -= 20

    if cuisine != "ALL" and cuisine in _normalize(item.category):
        score += 20
        reasons.append(f"Matches your {item.category} craving")
    elif cuisine != "ALL" and cuisine.lower() in (item.tags or "").lower():
        score += 12
        reasons.append(f"Flavor profile matches {cuisine.title()}")

    if diet == "NON_VEG" and not item.isVeg:
        score += 8
        reasons.append("Non-veg protein pick")
    elif diet == "VEG" and item.isVeg:
        score += 8
        reasons.append("100% vegetarian")

    if item.isPopular:
        score += 7
        reasons.append("Campus bestseller")

    if item.rating >= 4.5:
        score += 5
        reasons.append(f"High {item.rating:.1f}★ rating")

    if meal_style == "LIGHT" and item.price <= budget * 0.65:
        score += 6
        reasons.append("Great for a light meal")
    elif meal_style == "SOLO" and "filling" in (item.tags or "").lower():
        score += 6
        reasons.append("Filling solo meal")

    clamped = max(10, min(99, score))
    reason_text = " · ".join(reasons[:3]) if reasons else f"Fits comfortably within ₹{budget:.0f}"
    return clamped, reason_text


def _build_combos(items: List[MenuItemInput], budget: float, diet: str, cuisine: str) -> List[ComboRecommendation]:
    # Group items by restaurant so students can order combos from a single place
    by_rest: dict[int, List[MenuItemInput]] = {}
    for it in items:
        by_rest.setdefault(it.restaurantId, []).append(it)

    combos: List[ComboRecommendation] = []
    for rest_id, rest_items in by_rest.items():
        # Mains matching diet (prefer cuisine), Sides/Beverages (allow veg drinks/sides even for NON_VEG preference)
        mains = [i for i in rest_items if _matches_diet(i, diet) and i.category != "Beverages"]
        sides = [i for i in rest_items if i.category in ("Beverages", "Snacks") or "side" in (i.tags or "").lower()]

        for m in mains:
            if cuisine != "ALL" and cuisine not in _normalize(m.category):
                continue
            for s in sides:
                if s.id == m.id:
                    continue
                total = round(m.price + s.price, 2)
                if total <= budget:
                    remaining = round(budget - total, 2)
                    # Favor combos that use 70%-100% of the budget well
                    score = total / budget
                    combos.append(
                        ComboRecommendation(
                            title=f"{m.name} + {s.name}",
                            restaurantId=rest_id,
                            restaurantName=m.restaurantName,
                            items=[
                                {"id": m.id, "name": m.name, "price": m.price, "category": m.category, "isVeg": m.isVeg, "imageUrl": m.imageUrl},
                                {"id": s.id, "name": s.name, "price": s.price, "category": s.category, "isVeg": s.isVeg, "imageUrl": s.imageUrl},
                            ],
                            totalCost=total,
                            remainingBudget=remaining,
                            savingsTip=f"Bundle in a group order to save another ₹10–₹20 on shared delivery fees!",
                            reason=(
                                f"Uses ₹{total:.0f} of your ₹{budget:.0f} budget with ₹{remaining:.0f} left over"
                                f" — pairs a main dish with a {s.category.lower()} add-on from {m.restaurantName}."
                            ),
                        )
                    )
                    # Keep score implicit via total closeness to budget
                    if len(combos) > 40:
                        break

    # Sort closest to budget without exceeding, deduplicate titles
    seen = set()
    unique_combos: List[ComboRecommendation] = []
    for c in sorted(combos, key=lambda x: (x.remainingBudget, -len(x.title))):
        if c.title not in seen:
            seen.add(c.title)
            unique_combos.append(c)
        if len(unique_combos) == 4:
            break
    return unique_combos


def _optional_gemini_summary(req: RecommendationRequest, top_items: List[RecommendationItem], best_combos: List[ComboRecommendation]) -> Optional[str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not top_items:
        return None
    try:
        from google import genai  # type: ignore

        client = genai.Client(api_key=api_key)
        item_lines = ", ".join(f"{i.name} (₹{i.price:.0f}, {i.restaurantName})" for i in top_items[:3])
        combo_line = best_combos[0].title if best_combos else "None"
        prompt = (
            f"You are SmartBite AI inside CampusBites, a college food group ordering app in India. "
            f"Give one upbeat, concise 2-sentence recommendation for a student with budget ₹{req.budget:.0f}, "
            f"diet {req.dietPreference}, cuisine {req.cuisine}. Top matches: {item_lines}. "
            f"Best combo: {combo_line}. Mention saving delivery charges by ordering in a group."
        )
        response = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
        return (response.text or "").strip() or None
    except Exception:
        return None


@app.get("/health")
def health_check() -> dict[str, str]:
    has_llm = bool(os.getenv("GEMINI_API_KEY"))
    return {
        "status": "UP",
        "service": "smartbite-ai",
        "engine": "rule-based-smartbite-v1 + gemini" if has_llm else "rule-based-smartbite-v1",
        "mode": "llm-enhanced" if has_llm else "deterministic-rule-based",
    }


@app.post("/api/ai/recommendations", response_model=RecommendationResponse)
def recommend(req: RecommendationRequest) -> RecommendationResponse:
    catalog = req.menuItems if req.menuItems else FALLBACK_CATALOG
    diet = _normalize(req.dietPreference) or "ANY"
    cuisine = _normalize(req.cuisine) or "ALL"
    meal_style = _normalize(req.mealStyle) or "BALANCED"

    # Filter strictly within budget & diet
    eligible = [item for item in catalog if item.price <= req.budget and _matches_diet(item, diet)]

    # If cuisine specified, prefer exact cuisine first; otherwise include all eligible
    scored_items: List[RecommendationItem] = []
    for item in eligible:
        score, reason = _score_item(item, req.budget, diet, cuisine, meal_style)
        scored_items.append(
            RecommendationItem(
                id=item.id,
                name=item.name,
                restaurantId=item.restaurantId,
                restaurantName=item.restaurantName,
                category=item.category,
                price=item.price,
                isVeg=item.isVeg,
                rating=item.rating,
                deliveryTimeMins=item.deliveryTimeMins,
                imageUrl=item.imageUrl,
                matchScore=score,
                reason=reason,
            )
        )

    scored_items.sort(key=lambda x: (x.matchScore, x.rating, -x.price), reverse=True)
    top_items = scored_items[:6]

    best_combos = _build_combos(catalog, req.budget, diet, cuisine)
    if not best_combos and cuisine != "ALL":
        # Fallback combos across cuisines if no single-restaurant combo matched exact cuisine
        best_combos = _build_combos(catalog, req.budget, diet, "ALL")

    llm_summary = _optional_gemini_summary(req, top_items, best_combos)
    if llm_summary:
        summary = llm_summary
        engine = "smartbite-v1 + gemini-2.5-flash"
        is_llm = True
    elif top_items:
        lead = top_items[0]
        cuisine_note = f" in {req.cuisine}" if cuisine != "ALL" else ""
        combo_note = (
            f" Best-value combo: {best_combos[0].title} for ₹{best_combos[0].totalCost:.0f}."
            if best_combos
            else " Add to a CampusBites group order to split delivery fees!"
        )
        summary = (
            f"Found {len(eligible)} {diet.replace('_', '-').title() if diet != 'ANY' else ''} picks{cuisine_note} "
            f"within ₹{req.budget:.0f}. Top match: {lead.name} from {lead.restaurantName} at ₹{lead.price:.0f}.{combo_note}"
        )
        engine = "rule-based-smartbite-v1"
        is_llm = False
    else:
        summary = (
            f"No single menu item fits under ₹{req.budget:.0f} with {diet} filter. "
            f"Try raising your budget slightly (₹60–₹100) or switching to ANY diet preference."
        )
        engine = "rule-based-smartbite-v1"
        is_llm = False

    return RecommendationResponse(
        engine=engine,
        isLlmEnhanced=is_llm,
        budget=req.budget,
        dietPreference=diet,
        cuisine=cuisine,
        summary=summary,
        topItems=top_items,
        bestCombos=best_combos,
        disclaimer=(
            "Powered by SmartBite's deterministic scoring algorithm over the CampusBites demo catalog."
            + (" Narrative summary enhanced via Gemini API." if is_llm else " No external AI API call was faked.")
        ),
    )
