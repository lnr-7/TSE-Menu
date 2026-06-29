# TSE ERP — Quality Conditions & Error Flags
## Complete Descriptive Guide (No Code)

Rules for detecting impossible, suspicious, or risky data in catering operations.

---

## WASTAGE QUALITY CONDITIONS

### Condition 1: Production Exceeds Recipe Yield
**What it checks:** When you record the quantity produced for a dish, it should never exceed what the recipe is designed to yield.

**The Scenario:**
- Your Butter Chicken recipe is designed to yield 20 kg
- You logged production of 30 kg
- This violates physics — you made more than the recipe says is possible

**Why It Matters:**
- Either the production quantity is wrong (misrecorded)
- Or the recipe yield is wrong (outdated recipe data)
- Either way, you cannot trust the cost calculations

**What to Do:**
- Review production log — did you actually make 30 kg?
- Or did you make 20 kg but misrecord it as 30?
- Check the recipe — is it really a 20 kg yield?
- Correct the number before saving

**Flag Level:** 🛑 **ERROR** (Block save, impossible data)

---

### Condition 2: Consumed Exceeds Produced
**What it checks:** The amount of food eaten by guests cannot be more than the amount you produced.

**The Scenario:**
- You produced 20 kg of Paneer Tikka
- You logged 25 kg consumed by guests
- Impossible — guests ate more than existed

**Why It Matters:**
- One of the numbers is definitely wrong
- If consumed is wrong, you're misreporting guest appetite
- If produced is wrong, your cost calculations are off

**What to Do:**
- Double-check both numbers
- Which one is correct? Fix the wrong one
- Do not save until they align (produced ≥ consumed)

**Flag Level:** 🛑 **ERROR** (Block save, impossible data)

---

### Condition 3: Wastage Percentage Extremely High
**What it checks:** When wastage (produced - consumed) is very high, something unusual happened.

**The Scenario:**
- You produced 100 kg of Biryani
- Only 15 kg was eaten by guests
- Wastage: 85 kg (85%)
- This is extreme loss

**Why It Matters:**
- Almost all the food went to waste
- Possible reasons: dish was unpopular, over-production, spoilage, equipment failure, guest cancellation
- Huge financial loss
- Indicates a problem that needs investigation

**What to Do:**
- Document WHY the wastage was so high
- Was the dish unpopular? Did guests reject it?
- Did it spoil? Was portion sizing wrong?
- Adjust production quantities for similar events in future
- Review menu selection for that event

**Flag Level:** ⚠️ **WARNING** (Allow save, but mark as unusual)

**Threshold:** > 80% wastage triggers this flag

---

### Condition 4: Wastage Percentage Suspiciously Low
**What it checks:** When wastage is almost zero, it's unrealistically clean.

**The Scenario:**
- You produced 100 kg of Fried Rice
- 99 kg was consumed
- Wastage: 1 kg (1%)
- Almost no waste

**Why It Matters:**
- Real kitchens always have trim loss, spillage, plate waste
- <2% waste suggests either:
  - The logging is incomplete (you forgot to record waste)
  - The portion sizing is perfect (rare)
  - Guests ate everything including serving platters (unlikely)

**What to Do:**
- Verify the numbers are accurate
- Even well-managed dishes typically have 3-10% waste
- If this is truly zero waste, it's excellent — but rare
- Just confirm it's logged correctly

**Flag Level:** ℹ️ **INFO** (FYI only, no blocking)

**Threshold:** < 2% wastage (for dishes > 5 kg)

---

### Condition 5: Wasted Food Cost Too High
**What it checks:** The monetary value of wasted food is significantly higher than expected.

**The Scenario:**
- Butter Chicken costs ₹400 per 100 pax
- Expected waste cost for the event: ₹500
- Actual waste cost: ₹1,800 (3.6x more)
- This is a significant financial impact

**Why It Matters:**
- Wastage directly impacts profit
- High waste cost indicates either high-cost items wasted or high waste percentage
- Needs immediate attention

**What to Do:**
- Calculate: Waste % × Item Cost = Waste Cost
- If cost is unusually high, review:
  - Did we waste a premium ingredient? (e.g., saffron, imported cheese)
  - Was the waste percentage higher than normal?
  - Was there theft or unauthorized use?

**Flag Level:** ⚠️ **WARNING** (Allow save, but review)

**Threshold:** Actual waste cost > 3× expected waste cost

---

## EVENT ATTENDANCE QUALITY CONDITIONS

### Condition 6: Guest Attendance Falls Short
**What it checks:** Fewer guests than guaranteed affects revenue and food waste.

**The Scenario:**
- Event guaranteed: 200 guests
- Actual attendance: 140 guests (70% of guaranteed)
- Shortfall: 60 guests didn't show up

**Why It Matters:**
- Client was likely billed for 200 pax even though only 140 attended
- Kitchen over-prepared, leading to excess food/waste
- Staff ratios were planned for 200 but only needed for 140
- Revenue loss: 60 × price_per_pax

**What to Do:**
- Verify billing — was client charged for 200 or 140?
- Check food waste — over-produced for 200, only 140 attended
- Review catering margin — was it still profitable?
- Document reason for low attendance (cancellations? weather? other factors?)
- Adjust future similar event quotes to account for no-show risk

**Flag Level:** ⚠️ **WARNING** (Important for revenue tracking)

**Threshold:** Final attendance < 80% of guaranteed

---

### Condition 7: Guest Attendance Exceeds Expectation
**What it checks:** More guests than planned creates operational stress.

**The Scenario:**
- Event guaranteed: 200 guests
- Actual attendance: 260 guests (30% more than guaranteed)
- Overrun: 60 extra unexpected guests

**Why It Matters:**
- Kitchen wasn't staffed for 260, only 200
- Stock may run out (insufficient prep)
- Serving time becomes rushed
- Quality may suffer due to overcrowding
- Did we have enough food? Staff? Seating?

**What to Do:**
- Document how you handled the surge
- Did kitchen manage the extra plates?
- Did stock run out?
- Were guests adequately served?
- For future similar events, plan for 120% capacity buffer

**Flag Level:** ℹ️ **INFO** (Note for operational planning)

**Threshold:** Final attendance > 120% of guaranteed

---

### Condition 8: Billing Doesn't Match Attendance Change
**What it checks:** When attendance changes, the final bill should reflect that change.

**The Scenario:**
- Guaranteed: 200 pax @ ₹1,000/pax = ₹2,00,000 quoted
- Actual: 180 pax (90% of guaranteed)
- Expected final bill: ₹1,80,000 (180 × ₹1,000)
- Actual final bill: ₹2,10,000
- Deviation: 20% higher than expected based on actual pax

**Why It Matters:**
- Pricing logic is broken
- Client may dispute the bill if it doesn't align with actual headcount
- Revenue management issue

**What to Do:**
- Check if final price includes:
  - Discount (client negotiated lower per-pax rate)?
  - Premium (additional service charges)?
  - Minimum charge (client still pays for 200 even though 180 attended)?
- Document the pricing adjustment reason
- Verify it's been communicated to the client

**Flag Level:** ⚠️ **WARNING** (Billing integrity check)

**Threshold:** Final price deviates > 20% from expected (based on pax change)

---

## MENU QUALITY CONDITIONS

### Condition 9: Menu Quantities Don't Match Event Size
**What it checks:** The total portions planned across all menu items should equal the number of guests.

**The Scenario:**
- Event size: 200 guests
- Menu planned:
  - Butter Chicken: 150 portions
  - Paneer Tikka: 130 portions
  - Salad: 50 portions
  - Total: 330 portions
- Mismatch: 330 ≠ 200

**Why It Matters:**
- Some dishes are over-ordered (waste risk)
- Some courses may be skipped (not everyone eats salad)
- Over-ordering ties up budget unnecessarily
- Either quantities are wrong or menu strategy is unclear

**What to Do:**
- Clarify menu strategy:
  - Are all 200 guests eating all dishes? (sum should = 200 × num_courses)
  - Or do different courses serve different pax percentages?
  - Example: 200 guests, but only 80% eat dessert = 160 portions
- Align menu quantities to actual pax plan
- Or document intentionally why portions exceed/fall short

**Flag Level:** ⚠️ **WARNING** (Menu planning issue)

**Threshold:** Sum of menu item pax ≠ event guaranteed_pax

---

### Condition 10: Profit Margin is Dangerously Low
**What it checks:** The price-to-cost ratio leaves little room for operations and profit.

**The Scenario:**
- Menu cost per guest: ₹800
- Quoted price per guest: ₹900
- Profit margin: ₹100 per guest (11%)
- This is too thin

**Why It Matters:**
- ₹100/guest must cover:
  - Kitchen labor, plating, service
  - Venue rental, equipment, transport
  - Staff overhead, utilities, admin
  - Contingencies (spoilage, last-minute changes)
  - Profit
- 11% margin is unrealistic — will operate at loss or minimal profit

**What to Do:**
- Review pricing policy — what's the minimum acceptable margin?
- Options:
  - Increase quoted price (higher margin)
  - Reduce menu costs (cheaper ingredients/recipes)
  - Increase efficiency (reduce labor/waste)
- Don't accept events below minimum margin threshold

**Flag Level:** ⚠️ **WARNING** (Profitability check)

**Threshold:** Margin < 15% of selling price

---

### Condition 11: Menu Items Have No Cost Data
**What it checks:** Every dish on the menu must have a recipe with cost information.

**The Scenario:**
- Menu for event:
  - Butter Chicken: ₹400/pax ✓
  - Paneer Tikka: ₹350/pax ✓
  - Mystery Dish: ₹0/pax ✗ (no recipe linked)

**Why It Matters:**
- Cannot calculate true event cost
- Cannot verify pricing is correct
- Cannot track profitability
- Risk of under-pricing (take loss) or over-pricing (lose sale)

**What to Do:**
- Every dish must have a recipe with ingredient costs
- If dish is missing a recipe, create one before confirming the event
- Do not allow events with uncosted menu items
- Costing is foundational to everything

**Flag Level:** 🛑 **ERROR** (Block event save)

---

## INVENTORY QUALITY CONDITIONS

### Condition 12: Issuing More Stock Than Available
**What it checks:** You cannot issue (remove from stock) more inventory than currently in hand.

**The Scenario:**
- Current stock: 50 kg of Basmati Rice
- Trying to issue (use): 75 kg
- Shortage: 25 kg
- Stock would go negative (impossible)

**Why It Matters:**
- Inventory ledger would be corrupted
- Stock balance cannot be trusted
- You cannot use rice you don't have

**What to Do:**
- Verify the issue quantity — is it correct?
- Check current stock level — is it accurate?
- Either:
  - Reduce the issue quantity to ≤ available stock
  - OR receive new stock first, then issue
- Do not allow negative inventory

**Flag Level:** 🛑 **ERROR** (Block transaction)

---

### Condition 13: Unit Rate Changed Dramatically
**What it checks:** When recording an inventory transaction, the unit cost shouldn't jump drastically.

**The Scenario:**
- Current cost of Ghee: ₹100/liter
- This transaction recorded at: ₹175/liter (75% increase)
- Major price spike

**Why It Matters:**
- Either supplier raised prices significantly (legitimate)
- Or the price was entered incorrectly (data error)
- Affects inventory valuation and future cost tracking

**What to Do:**
- Verify the price is correct
- If supplier raised prices, update the cost_master reference rate
- If it's a data entry error, correct it
- Document large price changes for future reference

**Flag Level:** ⚠️ **WARNING** (Price integrity check)

**Threshold:** Unit rate deviates > 50% from current baseline

---

## RECIPE QUALITY CONDITIONS

### Condition 14: Recipe Has No Cost
**What it checks:** A recipe must have total ingredient costs calculated.

**The Scenario:**
- Recipe: Butter Chicken
- Ingredients: Chicken, cream, butter, spices
- Total cost for 100 pax: ₹0 (not filled in)

**Why It Matters:**
- Cannot use this recipe to price events
- Menu items linked to this recipe will show ₹0 cost
- Revenue calculations will be wrong

**What to Do:**
- Sum up all ingredient costs: ₹X per kg
- Multiply by yield: (₹X/kg) × (yield_kg) = Cost per 100pax
- Fill in the cost field
- Do not use recipe until costs are complete

**Flag Level:** 🛑 **ERROR** (Block recipe usage)

---

### Condition 15: Recipe Yield is Invalid
**What it checks:** A recipe must specify how much output it produces.

**The Scenario:**
- Recipe: Biryani
- Yield: -5 kg (negative?)
- Or Yield: 0 kg (nothing produced?)

**Why It Matters:**
- Cannot scale production from an invalid yield
- If yield is 0, how do you know how much to make for 200 guests?
- Impossible to calculate portion sizes

**What to Do:**
- Yield must be a positive number (e.g., 20 kg)
- Represents how much this recipe produces
- Required to calculate: "For 200 guests eating 100g each, I need 20 kg ÷ 100 × 200 = 40 kg of rice"
- Fix the yield value

**Flag Level:** 🛑 **ERROR** (Block recipe)

---

### Condition 16: Cost Per Kilogram is Extreme
**What it checks:** The cost per unit weight should fall within reasonable bounds.

**The Scenario A — Suspiciously Expensive:**
- Recipe cost: ₹40,000 for 20 kg of Biryani
- Cost per kg: ₹2,000/kg
- This suggests luxury ingredients (saffron, imported ghee, premium meat)

**The Scenario B — Suspiciously Cheap:**
- Recipe cost: ₹100 for 20 kg of Rice
- Cost per kg: ₹5/kg
- This is unrealistically cheap for restaurant-quality ingredients

**Why It Matters:**
- Extreme costs indicate either premium quality (legitimate) or data entry errors (mistake)
- Need to verify ingredients are actually that expensive/cheap

**What to Do:**
- For expensive recipes: Verify premium ingredients are intentional
- For cheap recipes: Check if ingredient costs were entered correctly
- Ensure consistency with market prices

**Flag Level:** ℹ️ **INFO** (Just verify, no blocking)

**Threshold:** Cost/kg > ₹5,000 OR < ₹10

---

### Condition 17: Recipe Ingredients Missing Costs
**What it checks:** Every ingredient in a recipe must have a cost rate assigned.

**The Scenario:**
- Recipe: Butter Chicken (for 100 pax)
- Ingredients:
  - Chicken: ₹300/kg ✓
  - Cream: ₹0/L ✗ (cost missing)
  - Butter: ₹400/kg ✓
  - Spices: ₹0 ✗ (cost missing)

**Why It Matters:**
- Recipe total cost = sum of all ingredient costs
- If ingredients are missing costs, total cost will be understated
- May under-price the menu item
- May lose profit or take a loss

**What to Do:**
- Add cost rates for ALL ingredients
- Even spices, salt, oil (they cost money)
- Completeness is critical for accurate event costing

**Flag Level:** ⚠️ **WARNING** (Allow save, but flag incomplete)

---

## SESSION QUALITY CONDITIONS

### Condition 18: Session Duration Unrealistic (Too Short)
**What it checks:** A meal service needs minimum time for setup, service, and cleanup.

**The Scenario:**
- Session: 18:00 - 18:30 (30 minutes)
- This is very rushed

**Why It Matters:**
- 30 minutes is not enough time to:
  - Seat guests
  - Serve food
  - Eat
  - Clear plates
- Quality will suffer
- Guest experience will be poor
- Likely a data entry error (maybe meant 18:00 - 21:30?)

**What to Do:**
- Verify the times are correct
- Most meal services need 1-3 hours
- If truly 30 min, confirm it's intentional (cocktail reception, snacks-only)
- Otherwise correct the end time

**Flag Level:** ℹ️ **INFO** (Verify, but not blocking)

**Threshold:** Duration < 60 minutes

---

### Condition 19: Session Duration Very Long
**What it checks:** Extended meal services require different logistics and staffing.

**The Scenario:**
- Session: 10:00 AM - 6:00 PM (8 hours)
- This is an all-day event

**Why It Matters:**
- Kitchen staff cannot work 8 hours straight without breaks
- Food quality degrades if prepared early
- Requires staff rotation and break scheduling
- Different operational planning needed

**What to Do:**
- Verify this is intentional (e.g., wedding day event)
- Plan staff shifts (4 hours + break + 4 hours)
- Discuss food prep timing with chef
- May require split service (mid-point refresh)

**Flag Level:** ℹ️ **INFO** (Plan accordingly, not blocking)

**Threshold:** Duration > 480 minutes (8 hours)

---

### Condition 20: Session Has No Guests
**What it checks:** An empty session (zero pax) serves no purpose.

**The Scenario:**
- Session 1: 18:00 (150 guests)
- Session 2: 20:00 (0 guests) ✗ (empty)

**Why It Matters:**
- Empty session wastes planning effort
- Confuses kitchen and staff
- No revenue, no food needed
- Likely a data entry artifact

**What to Do:**
- Delete the empty session
- Or add guests to it
- Do not leave placeholder sessions with 0 pax

**Flag Level:** ⚠️ **WARNING** (Clean up)

---

## Summary: What Each Flag Means

| Flag Type | Meaning | Action |
|-----------|---------|--------|
| 🛑 **ERROR** | Data is physically impossible or violates hard constraints | **BLOCK SAVE** — Fix before proceeding |
| ⚠️ **WARNING** | Data is suspicious or risky but possible | **ALLOW WITH CAUTION** — User can override after confirming |
| ℹ️ **INFO** | Data is valid but unusual or worth noting | **FYI ONLY** — No blocking, just inform user |

---

## How to Use This Guide

1. **When entering data:** Think about which conditions apply
2. **Before saving:** System will check all 20 conditions
3. **If errors appear:** Fix them — data is impossible
4. **If warnings appear:** Review and confirm you understand the risk
5. **If info appears:** Just be aware, proceed normally

This ensures data quality and catches mistakes early, before they cause operational issues or financial problems.
