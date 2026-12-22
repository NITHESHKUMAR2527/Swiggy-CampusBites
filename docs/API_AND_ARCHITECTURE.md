# CampusBites API & Architecture Reference

## Core REST Endpoints (`http://localhost:8080`)

### Health & Metadata
- `GET /api/health` — Backend readiness check
- `GET /api/colleges` — Seeded colleges and campus drop locations
- `GET /api/integration/swiggy/status` — Swiggy MCP adapter mode, capabilities & last op

### Authentication
- `POST /api/auth/register` — Register student (BCrypt + JWT)
- `POST /api/auth/login` — Email/password login (BCrypt + JWT)
- `POST /api/auth/demo-login` — Passwordless login strictly for pre-seeded demo accounts
- `GET /api/auth/demo-accounts` — List available demo accounts

### Student Profile & Rewards
- `GET /api/students/profile` — Current student profile
- `PUT /api/students/profile` — Update name, college, department, year
- `GET /api/rewards` — Points balance, money saved, badges, offers & history
- `GET /api/rewards/history` — Reward ledger entries

### Restaurants & Menus (via `SwiggyIntegrationService`)
- `GET /api/restaurants?q=&category=&vegOnly=` — Filtered restaurant discovery
- `GET /api/restaurants/{id}` — Restaurant details
- `GET /api/restaurants/{id}/menu?category=&vegOnly=&q=` — Filtered menu items

### Groups, Cart, Split Billing & Checkout
- `POST /api/groups` — Create group & generate unique `CB-XXXXXX` invite code
- `GET /api/groups` — List all groups
- `GET /api/groups/{id}` — Group details & member list
- `POST /api/groups/join` — Join group via invite code
- `POST /api/groups/{id}/invite` — Retrieve invite code & shareable message
- `POST /api/groups/{id}/demo-friends?populateItems=true` — Demo helper to populate 4 friends & Campus Food Hub dishes
- `POST /api/groups/{id}/coupon` — Apply or clear group coupon (`LUNCH50` or auto tier)
- `POST /api/groups/{id}/cart/items` — Add item to group cart
- `GET /api/groups/{id}/cart` — Combined cart (flat + grouped by student)
- `PUT /api/cart/items/{id}` — Update item quantity (**403 if not owned by caller**)
- `DELETE /api/cart/items/{id}` — Remove item (**403 if not owned by caller**)
- `GET /api/groups/{id}/bill` — Transparent proportional bill split + discount progress
- `POST /api/groups/{id}/payments/confirm` — Confirm simulated payment for one student
- `POST /api/groups/{id}/payments/confirm-all` — Confirm simulated payment for all members
- `POST /api/groups/{id}/checkout` — Place simulated order, snapshot splits & award rewards

### Orders & Tracking
- `GET /api/orders` — List placed group orders
- `GET /api/orders/{id}` — Full order with split receipt & payment references
- `GET /api/orders/{id}/tracking` — 5-stage simulated tracking timeline
- `POST /api/orders/{id}/tracking/advance` — Advance simulated stage (for demo walkthrough)

### SmartBite AI
- `POST /api/ai/recommendations` — Proxies to FastAPI (`8000`) with transparent Java rule-based fallback

### Admin & Configurable Discount Rules
- `GET /api/admin/analytics` — Aggregated KPIs, restaurant/item rankings, category mix & trends
- `GET /api/coupons` — List discount rules
- `POST /api/coupons` — Create new discount tier/coupon rule
- `PATCH /api/coupons/{id}/toggle` — Enable/disable rule

## Exact Bill Splitting Math

Using integer paise (`1 INR = 100 paise`), let student $i$ have food subtotal $s_i$ with total $S = \sum s_i$, total shared charges $C$, and total discount $D$:

1. For shared charges, compute exact share $q_i = C \cdot s_i / S$.
2. Assign $\lfloor q_i \rfloor$ paise to each student.
3. Distribute leftover $R = C - \sum \lfloor q_i \rfloor$ paise (+1 paisa each) to students sorted by descending fractional remainder $q_i - \lfloor q_i \rfloor$ (tie-break: higher $s_i$, lower student index).
4. Repeat steps 1–3 independently for discount $D$.
5. Final payable for student $i$ is $s_i + \text{charges}_i - \text{discount}_i$.

Invariant guaranteed for every group size:
$$\sum_i \text{final}_i = S + C - D = \text{Final Group Bill}$$
