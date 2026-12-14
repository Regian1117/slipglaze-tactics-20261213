/**
 * Tactical Briefings, Miss-Audit Commentary, Terrain Manual & Roster Lore Catalog.
 * Supports Campaign Atlas overlays, Boss Phase-2 telegraph banners,
 * deterministic miss-audit explanations, and Victory Audit Certificates.
 */

export const SECTOR_BRIEFINGS = {
  1: {
    title: 'Outer Kiln Yard',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Use Kiln Jet along central Wet Clay to raise instant Celadon cover and stop East Gate flankers.',
    openingPlan: 'Step Kiln-Stoker onto (2,3) or (3,3) and fire Kiln Jet east across (3,3)-(4,3) to bake double Celadon shields.',
    elevationNote: 'Western loading ramp (cols 0-1, rows 0-1, L2) yields +15% downward accuracy for Shard-Slinger.',
    wallAnchor: 'Vitrify (4,3) and (5,4) early to choke Ash-Pick Vanguard before Cinder-Marksman lines up from (7,1).',
    counterplayTip: 'Do not leave Glaze-Warden exposed on unbaked L0 slate facing (7,1); interpose (4,2) or baked (4,3) Celadon.',
    surgeWarning: 'Turn 3 Kiln Surge hardens unoccupied courtyard clay into permanent cover walls—clear foes or prime Shatter first.',
  },
  2: {
    title: 'Slip Trench Crossing',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Flooded trenches slow raiders; link two Clayed enemies with a cardinal Kiln Jet for a Turn 1 Shatter.',
    openingPlan: 'Coat Sluice Skirmisher (5,2) and Trench Pick (5,4) via Slip Cast, then align Kiln Jet along col 5 or row 3.',
    elevationNote: 'Central spine (4,2)-(4,4) at L1 bridges the twin L0 clay sluices without paying double movement cost.',
    wallAnchor: 'Baking (3,2) and (3,3) walls off western approach while isolating Soot-Sapper (6,3) from Canal Marksman.',
    counterplayTip: 'Watch Turn 3 Bellows Hound spawn from East Gate (8,3); keep Kiln-Mender off isolated L0 trench bottoms.',
    surgeWarning: 'Turn 3 surge converts unoccupied col 3 clay pools into an unbroken north-south Celadon barricade.',
  },
  3: {
    title: 'Parapet Ridge Courtyard',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Claim L2 northern ridge height for +15% accuracy and Crucible Shove drops onto low clay.',
    openingPlan: 'Advance Pike-Turner toward (4,1)-(5,1) to threaten L2->L0 drops on Ridge Vanguard (5,2) and Parapet Flanker (6,2).',
    elevationNote: 'Row 0 ridge sits at L2 over row 2-3 L0 clay basins, adding +6 ledge-drop damage and +15% downhill hit.',
    wallAnchor: 'Preserve (3,4) and (6,4) Celadon pillars against Tower Longbow (7,0) sightlines across the upper terrace.',
    counterplayTip: 'Never climb row 1 uphill into Parapet Flanker without Glaze Guard; use Slip Cast first to strip 10% evade.',
    surgeWarning: 'Turn 3 vitrification along (4,2)-(5,3) locks down the low courtyard—position Stoker east before Turn 3 ends.',
  },
  4: {
    title: 'Twin Chimneys Sluice',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Bake the East Gate threshold tile (8,3) shut to lock out late-turn raider reinforcements.',
    openingPlan: 'Push Kiln-Stoker down row 3 lane toward (5,3)-(7,3) while Glaze-Warden absorbs Chimney Crusher (5,3) slam.',
    elevationNote: 'Exhaust stacks at col 4-5 split north and south firing corridors; L1 corners offer clean flanking angles.',
    wallAnchor: 'Vitrifying (7,3) or sealing East Gate (8,3) cuts off the Turn 3 Ash-Pick wave from reaching row 3.',
    counterplayTip: 'Stack Sniper (7,0) threatens unshielded northern flankers—hug the (3,1)/(5,1) Celadon stack cover.',
    surgeWarning: 'Twin kiln vents at (4,2) and (4,4) punish static melee brawls; shove foes onto active vents on Turn 3.',
  },
  5: {
    title: 'Wet Clay Funnel',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'The Turn 3 Kiln Surge vitrifies empty mud pans — clear enemies off or detonate them before Turn 3 ends.',
    openingPlan: 'Saturate Funnel Lancer (5,3) and Glaze-Breaker (6,2) before Turn 3, then detonate double Shatter before surge.',
    elevationNote: 'Eastern L2 corner towers (7,1 and 7,5) house twin Char-Crossbows with +15% plunging fire over row 3.',
    wallAnchor: 'Bake (3,3) and (4,3) deliberately as staggered stepping cover rather than sealing your own path forward.',
    counterplayTip: 'Glaze-Breaker (6,2) destroys adjacent Celadon walls—eliminate or clay-snare it before relying on single-tile cover.',
    surgeWarning: 'Eight central clay tiles transform on Turn 3; leave a clear traversal corridor along row 2 or row 4.',
  },
  6: {
    title: 'East Flank Gatehouse',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Split attention between East and West arches; sealed campaign gates immediately block one flank.',
    openingPlan: 'Anchor Glaze-Warden near (4,2)-(4,3) Celadon masonry while Shard-Slinger contests the southern L2 watchtowers.',
    elevationNote: 'Southern L2 bastions (row 5-6) tower above northern L0 ash drifts; seize (1,5)-(2,6) early.',
    wallAnchor: 'Keep East Gate (8,3) contested or vitrified before Turn 3 Torch-Skirmisher reinforcement arrives.',
    counterplayTip: 'Pyre-Bomber (6,5) punishes adjacent Guild pairs—space units by at least 2 Manhattan tiles.',
    surgeWarning: 'Turn 5 West Gate spawn hits rear casters unless West Gate is sealed via Campaign Doctrine or guarded.',
  },
  7: {
    title: 'Glaze Steps Amphitheater',
    actLabel: 'ACT I · TERRACE FOUNDRY',
    briefing: 'Flank uphill via north/south L2 step spurs rather than charging straight into armored Shieldbearers.',
    openingPlan: 'Route Pike-Turner and Shard-Slinger onto row 1/row 5 L2 steps to bypass the central L1 step choke.',
    elevationNote: 'Stepped eastern ascent imposes -10% uphill hit penalty on direct center rushes; match L2 elevation first.',
    wallAnchor: 'Bake (2,3) or (4,3) to mask advancing Stokers from twin Altar Crossbows on col 8.',
    counterplayTip: 'Shard-Reaver (6,3) bounds past frontlines toward Kiln-Mender—pin it on (4,3) Wet Clay.',
    surgeWarning: 'Turn 3 step vitrification can lock ascending lanes; bake only flanking cover tiles, not narrow stairwells.',
  },
  8: {
    title: 'Soot Lock Foundry',
    actLabel: 'ACT I BOSS · SOOT-OVERSEER',
    briefing: 'Prime Soot-Overseer with Wet Clay before dropping it below 50% HP to blunt its Phase 2 vent eruption.',
    openingPlan: 'Clear Lock Escort (5,2) and Flue Guard (5,4) on Turns 1-2 while staging Shard-Slinger on the north L2 arch.',
    elevationNote: 'North/south L2 arches (cols 3-5) stay safely outside melee slam reach while granting +15% accuracy.',
    wallAnchor: 'Bake (3,2) and (3,4) to block Gantry Sniper (7,1) while fighting Soot-Overseer at the central plinth.',
    counterplayTip: 'Soot-Overseer Phase 2 ignites cardinal floor tiles into Kiln Vents (+2 ATK)—step diagonally, not cardinally.',
    surgeWarning: 'Turn 4 Foundry Soot-Sapper drops from (4,0) unless Soot Flue was sealed in earlier campaign choices.',
  },
  9: {
    title: 'Ash Basin Caldera',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Ash Drifts shield ranged attackers (+12% Dodge); disperse them with thermal jets or close-range shoves.',
    openingPlan: 'Hold western L2 rim corners or push south toward (3,3) clay to bake cover against Rim Crossbow (7,0).',
    elevationNote: 'Bowl walls drop from L2 outer rim into L0 caldera floor; Crucible Shoves off rim edges deal heavy fall shock.',
    wallAnchor: 'Preserve central Fissure (4,3) open as a shove target for Vault Lancer (6,3) and Caldera Pick (5,2).',
    counterplayTip: 'Avoid standing adjacent to (2,3), (6,2), or (6,4) Kiln Vents on Turn 3 eruption ticks (6 thermal DMG).',
    surgeWarning: 'Ash Drifts grant +10% to +12% dodge to raiders inside them—override with Clay (+10% Hit) or Kiln Jet.',
  },
  10: {
    title: 'Split Crucible Islands',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Use Pike-Turner along the twin Kiln Bridges to drop Shard-Reavers straight into the magma seam.',
    openingPlan: 'Claim North Bridge (4,1) with Glaze-Warden and South Bridge (4,5) with Pike-Turner to deny Reaver dives.',
    elevationNote: 'Twin plateaus sit at L1-L2 above L0 magma seams (cols 3 & 5), multiplying ledge-drop damage.',
    wallAnchor: 'Avoid baking Celadon onto bridge mouths (4,1)/(4,5) or you seal your own crossing into East Island.',
    counterplayTip: 'Span Bomber (7,5) targets clustered bridge crossings; stagger crossing across North and South spans.',
    surgeWarning: 'Turn 4 Bellows Hound arrives via East Island Span (8,3)—finish Bridge Reavers by Turn 3.',
  },
  11: {
    title: 'High-Fire Sniper Towers',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Raise mid-board Celadon cover quickly so elevated Char-Crossbows lose clean sightlines.',
    openingPlan: 'Fire Kiln Jet across (4,2)-(4,4) on Turn 1 to raise instant midfield walls blocking both L2 eastern towers.',
    elevationNote: 'Twin L2 eastern towers (cols 6-8, rows 0-1 & 5-6) rain +15% accuracy bolts across unshielded slate.',
    wallAnchor: 'West L1-L2 corner stacks at (0,0) and (0,6) let Shard-Slinger trade evenly with Tower Bows.',
    counterplayTip: 'Glaze-Breaker (5,3) marches directly toward your newly baked mid-walls—intercept with Pike-Turner.',
    surgeWarning: 'Turn 3 Cinder-Marksman spawns from Tower Gate (8,3); keep mid-board Celadon walls intact.',
  },
  12: {
    title: 'Molten Fissure Vault',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Keep Glaze-Warden anchored on the central L1 pillar and shove guards onto surrounding fissures.',
    openingPlan: 'Advance Pike-Turner onto central safe L1 stone (4,3) and hook Vault Crusher (5,3) onto col 4 fissures.',
    elevationNote: 'Central L1 island (4,3) overlooks the col 4 magma seam, giving reliable shove angles north and south.',
    wallAnchor: 'Rely on existing (3,1)/(3,5)/(5,1)/(5,5) Celadon pillars to screen Vault Bomber (7,1) mortar arcs.',
    counterplayTip: 'Slag Lancers possess 2-tile spear reach—do not park fragile Slip-Casters directly behind Warden.',
    surgeWarning: 'Vents at (4,0) and (4,6) erupt on Turn 3 cycles; fight inside the middle rows (2-4).',
  },
  13: {
    title: 'Dual Sluice Weir',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Thread Kiln Jet down Row 1 or Row 5 spillways to bake up to three Celadon blocks in a single shot.',
    openingPlan: 'Hold the central L2 causeway (row 3) with Shard-Slinger while Stoker vitrifies Row 1 clay against North Breaker.',
    elevationNote: 'Row 3 sits at L1-L2 above both flooded L0 clay spillways, granting +15% elevation over sluice raiders.',
    wallAnchor: 'Seal one spillway completely with baked Celadon so your squad can focus fire down the remaining lane.',
    counterplayTip: 'Weir Marksman (7,3) duels along the elevated center spine—break LOS with (3,2) or (5,4) masonry.',
    surgeWarning: 'Dual reinforcement gates at (8,1) and (8,5) activate Turns 3 and 5 unless previously sealed.',
  },
  14: {
    title: 'Cinder Perch Gallery',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Spread Guild units out along western L2 perches so Pyre-Bomber mortar arcs never hit two allies.',
    openingPlan: 'Place Shard-Slinger on (1,0) and Slip-Caster on (1,6) to pressure both North and South Gallery Bombers.',
    elevationNote: 'L2 gallery balconies ring an L0 smelting pit; stepping into row 3 without cover exposes you to crossfire.',
    wallAnchor: 'Keep Gallery Warden (5,3) pinned between (4,1)/(4,5) pillars while snipers dismantle the perches.',
    counterplayTip: 'Turn 4 Shard-Reaver leaps from (8,3)—reserve one Crucible Shove or Slip Cast for backline defense.',
    surgeWarning: 'Center ash drift at (3,3) slows retreat across the pit; traverse along the elevated north/south wings.',
  },
  15: {
    title: 'Smelter Lock Bulkhead',
    actLabel: 'ACT II · CRUCIBLE VAULTS',
    briefing: 'Bypass 30-HP Crucible Guard armor using Glaze Shatter chains and Slag Breaker ward strips.',
    openingPlan: 'Slip Cast Bulkhead Sentinels (5,2) and (5,4) first, then cleave both through (4,2)/(4,4) clay with Kiln Jet.',
    elevationNote: 'Twin L2 ledges at cols 2-3 overlook the bulkhead threshold, aiding early accuracy against armored foes.',
    wallAnchor: 'Use pre-existing (4,1)-(4,5) Celadon bastions as blast shields against Bulkhead Marksman (8,0).',
    counterplayTip: 'Avoid trading basic melee hits against 30-HP Crucible Guards—Shatter + Fissure shoves end them twice as fast.',
    surgeWarning: 'Turn 4 Pyre-Bomber and Turn 6 Slag Lancer waves stack quickly if Smelter Door stays unsealed.',
  },
  16: {
    title: 'Crucible Core',
    actLabel: 'ACT II BOSS · MOLTEN COLOSSUS',
    briefing: 'Molten Colossus splits cardinal tiles into Molten Fissures at <=60% HP; keep ranged casters at L2 corners.',
    openingPlan: 'Eliminate Core Lancer (5,1) and Crucible Flanker (5,5) first while priming Colossus (6,3) with Wet Clay.',
    elevationNote: 'Outer L2 rim corners stay clear of Colossus Phase 2 cardinal fissure cracks and Crucible Slam zones.',
    wallAnchor: 'Bake (3,3) or use (3,1)/(3,5) Celadon pillars to shelter Kiln-Mender from Catwalk Bow (8,0).',
    counterplayTip: 'Once Colossus hits Phase 2, shove Core Bulwark (7,1) or escorts straight into the newly cracked fissures.',
    surgeWarning: 'Core vents at (2,2), (2,4), and (7,3) erupt every 3rd turn—never linger orthogonally beside vents.',
  },
  17: {
    title: 'Glaze Bridge Viaduct',
    actLabel: 'ACT III · GRAND KILN',
    briefing: 'Viaduct rails amplify Crucible Shoves; clear bridge blockers off the span to advance rapidly.',
    openingPlan: 'Drive Pike-Turner along glazed causeway (row 3) to hurl Viaduct Bulwark (5,3) off the L2 rail into L0.',
    elevationNote: 'Central viaduct deck holds continuous L2 height across cols 1-7 over L0 gorge fissures on rows 0 & 6.',
    wallAnchor: 'Do not block the 3-tile bridge span with accidental Celadon walls—aim Kiln Jets diagonally or off-span.',
    counterplayTip: 'East Pier Bow (7,3) holds clear sight down the aqueduct; move behind Glaze-Warden Phalanx Ward.',
    surgeWarning: 'Turn 4 Shard-Reaver approaches from Viaduct Gate (8,3); keep Mender protected in the middle of the span.',
  },
  18: {
    title: 'Concentric Kiln Ramparts',
    actLabel: 'ACT III · GRAND KILN',
    briefing: 'Seize the central Crown (4,3) while using inner Celadon pillars to break rim sniper crossfire.',
    openingPlan: 'Contend Ring Captain (4,3) via Slip Cast + Crucible Shove, then occupy the central L2 Crown by Turn 3.',
    elevationNote: 'Corner L2 sniper towers face the central L2 Crown; inner Celadon rings (4,2)/(4,4) block vertical bolts.',
    wallAnchor: 'Maintain inner ring cover at (2,1), (6,1), (2,5), (6,5) until both tower Char-Crossbows fall.',
    counterplayTip: 'North Rampart Breaker (5,1) targets your inner cover—focus it down before settling on the Crown.',
    surgeWarning: 'Outer Ring (8,3) and Inner Ring (0,3) spawns threaten pincer collapse on Turns 3 and 5.',
  },
  19: {
    title: 'Pressurized Flue Maze',
    actLabel: 'ACT III · GRAND KILN',
    briefing: '2-turn Kiln Surge cycle bakes baffle chokes fast — position units carefully around active vents.',
    openingPlan: 'Exploit staggered baffle walls to isolate Baffle Stalkers (5,1)/(5,5) before Maze Crusher (6,3) arrives.',
    elevationNote: 'Low L0 corridor floors around L1 baffle blocks negate sniper arcs—melee and short-range jets dominate.',
    wallAnchor: 'Avoid baking narrow choke tiles (3,1)/(3,3)/(3,5) shut until flanking Stalkers are trapped inside.',
    counterplayTip: 'Accelerated 2-turn vent eruptions hit (3,2), (3,4), (5,3), and (7,3)—end turns diagonally to vents.',
    surgeWarning: 'Turn 2 and Turn 4 surges rewrite clay rapidly; count surge ticks on the top ribbon every turn.',
  },
  20: {
    title: 'Vitrified Causeway',
    actLabel: 'ACT III BOSS · SLAG MATRIARCH',
    briefing: 'Slag Matriarch floods diagonal tiles into Slag Pits at <=50% HP; fight from the glazed outer causeways.',
    openingPlan: 'Split Guild pairs along North (row 1) and South (row 5) L2 glazed causeways to flank Matriarch (6,3).',
    elevationNote: 'Twin L2 causeways run the full width above L0 fissures and center slag hazards, preserving +15% hit.',
    wallAnchor: 'Use (3,3) and (5,3) central masonry to absorb cross-lane shots while breaking Causeway Guard.',
    counterplayTip: 'When Matriarch triggers Phase 2 Glaze Guard (-25% hit), crack her Ward with Slag Breaker or Shatter Nova.',
    surgeWarning: 'Diagonal Slag Pits spawned at <=50% HP punish clustering around (6,3); stay on glazed rails.',
  },
  21: {
    title: 'Twin Furnace Exchange',
    actLabel: 'ACT III · GRAND KILN',
    briefing: 'Hold the central 3x3 L2 mesa while firing downward across both outer furnace vents.',
    openingPlan: 'Rush Glaze-Warden and Shard-Slinger onto the central L2 mesa (cols 3-5, rows 2-4) on Turn 1.',
    elevationNote: 'Central L2 fortress commands +15% accuracy over North/South L0 furnace alleys and corner vents.',
    wallAnchor: 'Pre-built Celadon walls at mesa corners shield against Pyre-Bombers at (6,1) and (6,5).',
    counterplayTip: 'Do not chase fleeing foes down into (4,1)/(4,5) vent alleys before Turn 3 eruption resolves.',
    surgeWarning: 'Turn 3 Shard-Reaver flanks from (8,3); keep rear mesa corner guarded with Pike-Turner.',
  },
  22: {
    title: 'Grand Kiln Spire',
    actLabel: 'ACT III · GRAND KILN',
    briefing: 'Use switchback cover walls to advance uphill safely under plunging Char-Crossbow volleys.',
    openingPlan: 'Climb via the southern L2 spur (2,6)-(3,6) or bake ascending col 2-4 clay into switchback shields.',
    elevationNote: 'East Spire Summit sits at L2 above western L0 approach—overcome -10% uphill penalty with Flank & Clay.',
    wallAnchor: 'Keep Switchback Bulwark (5,3) pinned behind baked clay while Shard-Slinger clears Summit Snipers.',
    counterplayTip: 'Summit Bomber (8,4) punishes slow climbs along row 3; vary elevation paths between turns.',
    surgeWarning: 'Turn 4 Glaze-Breaker descends from (8,3) to smash switchback walls—burst it down mid-slope.',
  },
  23: {
    title: 'Twin Wardens Sanctum',
    actLabel: 'ACT III ELITE · TWIN WARDENS',
    briefing: 'Focus down Soot-Overseer first before triggering Slag Matriarch Phase 2 to prevent overlapping eruptions.',
    openingPlan: 'Concentrate full Guild squad north toward Sanctum Overseer (6,1) while blocking South approaches with walls.',
    elevationNote: 'Central Sanctum Dais (4,3) at L2 divides boss sightlines once (3,3)/(5,3) Celadon colonnade is reinforced.',
    wallAnchor: 'Bake (3,4) and (5,4) deliberately to delay Sanctum Matriarch (6,5) while finishing Overseer.',
    counterplayTip: 'Triggering both bosses below 50% HP on the same turn floods both vents and slag pits simultaneously.',
    surgeWarning: 'Sealed East/West Sanctum gates eliminate Turn 5 Pyre-Bomber pressure—leverage earlier seals.',
  },
  24: {
    title: 'Grand Crucible Throne',
    actLabel: 'FINAL BOSS · GRAND KILN WARDEN',
    briefing: 'Every previously sealed Gate seals a Throne wave; combine Shatters and Ledge Drops to fell the Warden.',
    openingPlan: 'Breach the inner ring (3,2)-(5,4), eliminate Throne Guard pairs with Shatter chains, and seize Throne Dais (4,3).',
    elevationNote: 'Central L2 Dais (4,3) and Crown Arch (4,0) sit level with corner towers, neutralizing boss elevation.',
    wallAnchor: 'Keep (3,2)/(3,4)/(5,2)/(5,4) pillars standing as shield anchors during Grand Kiln Overdrive turns.',
    counterplayTip: 'Grand Kiln Warden Phase 2 opens alternating Fissures and Vents across the Dais—use Mend Glaze every surge.',
    surgeWarning: 'Throne waves spawn on Turns 4, 6, and 8 from any unsealed East, Foundry, or West campaign gate.',
  },
};

export const TERRAIN_TACTICAL_MANUAL = {
  slate: {
    name: 'Kiln Slate',
    moveCostRule: '1 MV per step; neutral baseline footing for all Guild and Raider classes.',
    coverRule: '0% directional cover delta; relies on adjacent Celadon or elevation for defense.',
    hazardRule: '0 thermal hazard damage; safe staging ground during Kiln Surge turns.',
    vitrificationRule: 'Can be coated by Slip Cast into Wet Terracotta Clay, then baked by Kiln Jet.',
    tacticalAdvice: 'Use open Slate lanes for flanking sprints and clean retreat paths.',
  },
  clay: {
    name: 'Wet Terracotta Slip',
    moveCostRule: '2 MV per step; halves nimble flanking movement and traps heavy raiders.',
    coverRule: '-10% cover delta and inflicts Clayed status (+10% Hit, 0% Evade, primes Shatter).',
    hazardRule: '0 direct burn, but amplifies incoming Kiln Jet fire into +6/+8 Glaze Shatter bursts.',
    vitrificationRule: 'Unoccupied Clay struck by Kiln Jet or Kiln Surge bakes permanently into Celadon Wall.',
    tacticalAdvice: 'Always decide whether a Clay tile should remain a Shatter primer or become a blocking wall.',
  },
  celadon: {
    name: 'Celadon Wall',
    moveCostRule: '99 MV (impassable); completely blocks unit pathing and halts cardinal Kiln Jets.',
    coverRule: '+25% directional cover when interposed between attacker and defender.',
    hazardRule: '0 burn; acts as a hard backstop for Crucible Shove wall-crush bonus damage.',
    vitrificationRule: 'Permanent glazed ceramic; only Glaze-Breaker hammers or demolition skills crack it.',
    tacticalAdvice: 'Place Celadon one tile short of enemy snipers to create safe corner peeks.',
  },
  kiln: {
    name: 'Kiln Vent',
    moveCostRule: '1 MV passable grate; safe between surges but deadly on active eruption ticks.',
    coverRule: '0% cover; exposes units to flanking trajectories.',
    hazardRule: 'Deals 6 thermal damage on Kiln Surge cycles or when enemies are shoved onto the vent.',
    vitrificationRule: 'Never vitrifies into walls; sustains permanent thermal pressure throughout battle.',
    tacticalAdvice: 'Position Pike-Turner adjacent to vents to convert 1-tile shoves into lethal 2-hit combos.',
  },
  fissure: {
    name: 'Molten Fissure',
    moveCostRule: '2 MV hazard seam; penalizes crossing and strips defensive footing.',
    coverRule: '-10% cover stability; unsafe for holding prolonged standoffs.',
    hazardRule: 'Deals 6 magma damage immediately upon entry or Crucible Ledge Drop.',
    vitrificationRule: 'Cannot be paved over by standard Kiln Jets; Boss Phase 2 slams crack new fissures.',
    tacticalAdvice: 'Turn enemy bosses away from fissures with Shoves rather than stepping over seams yourself.',
  },
  ash_drift: {
    name: 'Ash Drift',
    moveCostRule: '2 MV loose volcanic ash; slows heavy armored infantry.',
    coverRule: '+10% to +12% visual concealment dodge against long-range projectiles.',
    hazardRule: '0 direct burn; obscures enemy crossbows unless cleared by thermal jet or Clay.',
    vitrificationRule: 'Superheated Ash Drifts vitrify into solid Celadon slag under Kiln Surge.',
    tacticalAdvice: 'Strike Ash Drift snipers with Clay or Kiln Jet line hits to bypass ranged concealment.',
  },
  slag_pit: {
    name: 'Slag Pit',
    moveCostRule: '2 MV viscous molten slag; stalls non-agile raiders.',
    coverRule: '-10% defensive penalty due to unstable molten crust.',
    hazardRule: 'Corrosive 5-6 burn at turn resolution; generated by Slag Matriarch Phase 2.',
    vitrificationRule: 'Remains hazardous throughout encounter; route around via Glazed Causeways.',
    tacticalAdvice: 'Never cluster melee units inside Slag Pits during boss overdrive windows.',
  },
  kiln_bridge: {
    name: 'Kiln Bridge',
    moveCostRule: '1 MV reinforced span over chasm fissures.',
    coverRule: '+5% parapet rail stability against flank volleys.',
    hazardRule: '0 deck burn, but perpendicular shoves hurl units directly into adjacent chasm fissures.',
    vitrificationRule: 'Permanent structural span; avoid sealing bridge mouths with Celadon walls.',
    tacticalAdvice: 'Anchor Glaze-Warden on bridgeheads while Pike-Turner clears span blockers sideways.',
  },
  glazed_causeway: {
    name: 'Glazed Causeway',
    moveCostRule: '1 MV frictionless glass deck; ideal for rapid Turn-1 elevation climbs.',
    coverRule: '0% cover; rely on side Celadon pillars when sprinting down causeways.',
    hazardRule: '0 burn; shields runners from lower-level Slag Pits.',
    vitrificationRule: 'Pre-vitrified roadway immune to mud bogging.',
    tacticalAdvice: 'Use Glazed Causeways to split boss attention across parallel lanes.',
  },
  sealed_gate: {
    name: 'Sealed Gate Masonry',
    moveCostRule: '99 MV impassable vitrified archway.',
    coverRule: '+35% heavy masonry cover (-30% to -35% incoming projectile accuracy).',
    hazardRule: '0 burn; permanently shuts down that gate’s reinforcement wave table.',
    vitrificationRule: 'Locked across campaign sectors once sealed by Kiln Jet or Foundry Doctrine.',
    tacticalAdvice: 'Seal East or Foundry gates early in Act I to trivialize Act III Throne spawns.',
  },
};

export const ELEVATION_AND_COVER_DOCTRINE = {
  highGroundAccuracy: '+15% Hit when firing from higher elevation onto lower elevation.',
  uphillPenalty: '-10% Hit when attacking strictly uphill from L0 toward L1/L2 targets.',
  celadonDirectionalCover: '-25% Hit when a Celadon Wall stands directly along the shot vector.',
  sealedGateCover: '-30% Hit when firing past Sealed Gate Masonry.',
  flankBonus: '+15% Hit when an allied unit threatens the defender from an opposite/adjacent side.',
  clayedModifier: '+10% Hit against Clayed targets, forces Evade to 0%, and unlocks +6..+8 Shatter bonus.',
  ledgeDropFormula: 'Shoving a target off L1/L2 onto lower elevation adds +6 Drop Damage (+8 into Fissure).',
  missAuditRule: 'Every missed shot records exact deterministic roll vs threshold and dominant cover/elevation cause.',
};

export const MISS_AUDIT_TEMPLATES = {
  celadon_cover: 'MISS: {attacker} missed {defender} due to Celadon Cover -25% (rolled {roll} above {threshold}%)',
  sealed_gate: 'MISS: {attacker} deflected by Sealed Gate Masonry -30% (rolled {roll} above {threshold}%)',
  elevation_uphill: 'MISS: {attacker} shot wide firing Uphill -10% (rolled {roll} above {threshold}%)',
  glaze_guard: 'MISS: {attacker} glanced off Glaze Guard Ward -25% (rolled {roll} above {threshold}%)',
  ash_concealment: 'MISS: {attacker} lost target in Ash Drift -12% (rolled {roll} above {threshold}%)',
  evasion_dodge: 'MISS: {defender} dodged cleanly on dry slate (rolled {roll} above {threshold}%)',
};

export const BOSS_PHASE2_WARNINGS = {
  soot_overseer: {
    headline: 'PHASE 2: SOOT-OVERSEER',
    callout: 'Soot-Overseer ignites cardinal floor tiles into live Kiln Vents (+2 ATK).',
    counterTip: 'Step clear of adjacent vents before Turn Surge or seal flank with Celadon.',
    triggerHpPct: 55,
    terrainRewrite: '4 cardinal tiles around Overseer convert into live Kiln Vents.',
    safePerches: 'North/South L2 Foundry arches (cols 3-5, rows 0 & 6).',
    priorityAbilities: ['slip_cast', 'kiln_jet', 'glaze_guard'],
    squadFormation: 'Keep Mender and Slinger diagonal to Overseer; anchor Warden 1 tile west behind Celadon.',
    fatalMistake: 'Leaving two wounded casters orthogonally adjacent during Turn 3/6 Kiln Surge.',
  },
  molten_colossus: {
    headline: 'PHASE 2: MOLTEN COLOSSUS',
    callout: 'Crucible Slam purges Clay and fractures 4 cardinal tiles into Molten Fissures.',
    counterTip: 'Shove escorts into the new Fissures and snipe Colossus from L2 parapet.',
    triggerHpPct: 60,
    terrainRewrite: 'Cardinal tiles around Colossus fracture into 6-DMG Molten Fissures.',
    safePerches: 'Outer L2 rim corners (0,0), (0,6), (8,0), (8,6).',
    priorityAbilities: ['crucible_shove', 'shard_volley', 'kiln_jet'],
    squadFormation: 'Form an L-shaped crossfire outside the 3-tile Crucible Slam arc.',
    fatalMistake: 'Clustering melee attackers in front of Colossus while Phase 2 is primed.',
  },
  slag_matriarch: {
    headline: 'PHASE 2: SLAG MATRIARCH',
    callout: 'Vitreous Slag Eruption floods diagonal tiles into Slag Pits and raises Glaze Guard.',
    counterTip: 'Crack her Ward with Slag Breaker or detonate Shatter Nova.',
    triggerHpPct: 50,
    terrainRewrite: 'Diagonal tiles flood into corrosive Slag Pits; Matriarch gains -25% Ward.',
    safePerches: 'North and South L2 Glazed Causeways (rows 1 & 5).',
    priorityAbilities: ['kiln_jet', 'slip_cast', 'mend_glaze'],
    squadFormation: 'Split squad evenly across North and South causeways to force crossfire.',
    fatalMistake: 'Trading low-accuracy unbuffed bolts into Glaze Guard without stripping Clay/Ward.',
  },
  grand_kiln_warden: {
    headline: 'PHASE 2: GRAND KILN OVERDRIVE',
    callout: 'Apex Warden opens alternating Fissures and Vents across the Throne Dais (+2 ATK).',
    counterTip: 'Use Mend Glaze and Celadon Aegis while chaining final Shatter bursts.',
    triggerHpPct: 55,
    terrainRewrite: 'Alternating Fissures and Vents erupt across the Throne Dais periphery.',
    safePerches: 'Central L2 Dais (4,3) behind intact (3,2)-(5,4) Celadon pillars.',
    priorityAbilities: ['kiln_jet', 'crucible_shove', 'mend_glaze'],
    squadFormation: 'Preserve 4-tile spacing around Dais while rotating Glaze Guard on frontline.',
    fatalMistake: 'Entering Sector 24 with all three campaign gates unsealed.',
  },
};

export const UNIT_POSITIONING_GUIDE = {
  kiln_stoker: { role: 'Vitrifier', preferredTile: 'L1/L0 behind Clay lanes', synergy: 'Pairs with Slip-Caster for 3-tile Shatter + Wall lines.', danger: 'Exposed if isolated after firing cardinal Jet.' },
  glaze_warden: { role: 'Anchor Tank', preferredTile: 'Choke thresholds & L1 pillars', synergy: 'Glaze Guard absorbs Marksman focus while shielding casters.', danger: 'Kiln-Crusher armor-piercing swings.' },
  slip_caster: { role: 'Primer', preferredTile: 'Mid-range behind Celadon', synergy: 'Coats grouped raiders to set up multi-target Shatter.', danger: 'Low max HP against Shard-Reavers.' },
  shard_slinger: { role: 'Elevation Sniper', preferredTile: 'L2 corner parapets', synergy: '+15% accuracy downhill finishes wounded Crossbows.', danger: 'Uphill counter-angles if caught on L0.' },
  pike_turner: { role: 'Displacement', preferredTile: 'Bridge edges & L2 lips', synergy: 'Crucible Shove turns vents and fissures into 14+ DMG kills.', danger: 'Outranged on flat open slate.' },
  kiln_mender: { role: 'Triage Support', preferredTile: 'Protected rear L1/L2 step', synergy: 'Mend Glaze cleanses thermal burn and refreshes Ward.', danger: 'Pyre-Bomber splash when clustered.' },
  ember_vitrifier: { role: 'Master Vitrifier', preferredTile: 'Refracting behind baked walls', synergy: 'Extended thermal beams lock down twin gates.', danger: 'Glaze-Breaker wall demolition.' },
  celadon_bastion: { role: 'Immovable Bulwark', preferredTile: 'Adjacent to Celadon stone', synergy: 'Immune to knockback on bridgeheads and throne chokes.', danger: 'Slag Pits bypass physical armor.' },
  terracotta_weave: { role: 'Mass Primer', preferredTile: 'High-ground flank', synergy: 'Dual-tile clay saturation primes instant Shatter Novas.', danger: '2-MV clay self-bogging.' },
  prism_crossbow: { role: 'Ricochet Sniper', preferredTile: 'Diagonal to Celadon pillars', synergy: 'Banks shots around enemy cover without losing accuracy.', danger: 'Bellows Hound rush.' },
  crucible_halberd: { role: 'Viaduct Champion', preferredTile: '2-tile bridge approaches', synergy: 'Controls entire bridge spans with pull/shove reach.', danger: 'Twin Sniper crossfire.' },
  hearth_restorer: { role: 'Overdrive Medic', preferredTile: 'Near safe kiln grates', synergy: 'Converts ambient kiln heat into squad-wide sustain.', danger: 'Active Turn 3 vent blasts.' },
  ash_pick: { role: 'Frontline Chipper', threat: 'Medium', counterplay: 'Slow 2-tile pursuit; kite across Wet Clay.' },
  torch_skirmisher: { threat: 'Flank Pressure', counterplay: 'Interpose Celadon walls; low HP falls to single Shatter.' },
  kiln_crusher: { threat: 'Heavy Melee', counterplay: 'Do not trade blows—drop off ledges or Shatter armor.' },
  cinder_marksman: { threat: 'Long-Range', counterplay: 'Raise Celadon cover along shot line to force -25% misses.' },
  soot_sapper: { threat: 'Vent Saboteur', counterplay: 'Eliminate before Turn 3 surge near vents.' },
  slag_lancer: { threat: '2-Tile Spear', counterplay: 'Bait lunge into Clay then shove off bridge.' },
  bellows_hound: { threat: 'Fast Pursuer', counterplay: 'Root with Slip Cast to strip 12%+ evasion.' },
  glaze_breaker: { threat: 'Wall Shatterer', counterplay: 'Focus fire first before investing in wall-dependent cover.' },
  char_crossbow: { threat: 'L2 Sniper', counterplay: 'Match elevation or block sightline with midfield Celadon.' },
  crucible_guard: { threat: '30-HP Sentinel', counterplay: 'Bypass armor via Shatter chains and Fissure drops.' },
  pyre_bomber: { threat: 'AoE Mortar', counterplay: 'Maintain 2-tile squad spacing on low ground.' },
  shard_reaver: { threat: 'Chasm Diver', counterplay: 'Guard bridge mouths with Pike-Turner reaction range.' },
  soot_overseer: { threat: 'Act I Boss', counterplay: 'Prime Clay pre-Phase 2 and fight diagonally to vents.' },
  molten_colossus: { threat: 'Act II Boss', counterplay: 'Fight from L2 corners and use Phase 2 fissures against escorts.' },
  slag_matriarch: { threat: 'Act III Boss', counterplay: 'Strip Phase 2 Glaze Guard before committing heavy finishers.' },
  grand_kiln_warden: { threat: 'Final Boss', counterplay: 'Enter with sealed campaign gates and rotate Mend Glaze.' },
};

export const VICTORY_GRADE_REMARKS = {
  S: {
    terrace: 'Master Kiln Architecture: foundry lanes vitrified ahead of par with decisive Shatter chains.',
    crucible_vaults: 'Crucible Mastery: high-ground control and fissure drops broke vault defenses cleanly.',
    grand_kiln: 'Grand Kiln Sovereign: apex foundry reclaimed with precision ceramic discipline.',
  },
  A: {
    terrace: 'Clean Foundry Advance: solid wall control and minimal Guild wear.',
    crucible_vaults: 'Vaults Breached: strong positional discipline neutralized enemy elevation.',
    grand_kiln: 'Grand Kiln Victor: endured fierce thermal surges and claimed the summit.',
  },
  B: {
    terrace: 'Foundry Cleared: heavy skirmishes weathered through steady Glaze Guard.',
    crucible_vaults: 'Hard-Fought Vault Clear: survived magma attrition to secure the gate.',
    grand_kiln: 'Spire Hard-Won: relentless thermal pressure overcome by grit.',
  },
  C: {
    terrace: 'Narrow Terrace Survival: tighten clay-shatter sequencing before Act II.',
    crucible_vaults: 'Pyrrhic Vault Crossing: reinforce armor via Annealed Armor or Mend Glaze.',
    grand_kiln: 'Throne Barely Held: sealed gates and final triage carried the day.',
  },
};

export const CAMPAIGN_VICTORY_AUDIT_TEMPLATES = {
  gradeThresholds: { S: { maxTurnDelta: 0, maxDowned: 0 }, A: { maxTurnDelta: 2, maxDowned: 1 }, B: { maxTurnDelta: 4, maxDowned: 2 } },
  gateSealSummaries: {
    0: 'No Campaign Gates Sealed — all enemy reinforcement arches remained open.',
    1: '1 Gate Sealed — partial flank suppression achieved across sector transitions.',
    2: '2 Gates Sealed — strong kiln containment denied twin reinforcement corridors.',
    3: 'All 3 Great Gates Sealed — maximum Grand Crucible wave lockdown achieved.',
  },
  mvpCommendations: {
    stoker: 'Kiln-Stoker commended for decisive vitrification geometry.',
    warden: 'Glaze-Warden commended for unbroken threshold defense.',
    caster: 'Slip-Caster commended for multi-target clay priming.',
    slinger: 'Shard-Slinger commended for high-ground counter-battery fire.',
    pike: 'Pike-Turner commended for lethal ledge and vent displacements.',
    mender: 'Kiln-Mender commended for zero-loss thermal triage.',
  },
};

export const ROSTER_LORE_ENTRIES = {
  kiln_stoker: 'Guild furnace-lance specialist trained to flash-bake wet terracotta into load-bearing Celadon barricades.',
  glaze_warden: 'Armored porcelain sentinel sworn to hold gate thresholds against siege maulers.',
  slip_caster: 'Master hydraulic potter slinging pressurized terracotta slip to bog fast raiders.',
  shard_slinger: 'Parapet arbalest marksman firing razor-edged porcelain bolts from upper terraces.',
  pike_turner: 'Agile hook-pikeman forged on kiln viaducts to topple armored guards into slag chasms.',
  kiln_mender: 'Brazier-bearing artisan fusing cracked ceramic plating under live furnace fire.',
  ember_vitrifier: 'Senior Stoker master whose twin-vent lance refracts beams along baked walls.',
  celadon_bastion: 'Living gatehouse bulwark impervious to knockback while braced against Celadon stone.',
  terracotta_weave: 'High-guild alchemist saturating entire enemy squads in conductive wet slip.',
  prism_crossbow: 'Elite siege sniper banking crystal-tipped shafts off glazed surfaces.',
  crucible_halberd: 'Vault vanguard champion turning every bridge rail into a fatal drop zone.',
  hearth_restorer: 'Grand Kiln triage master drawing vitality directly from furnace exhaust grates.',
  ash_pick: 'Sintered-iron shock trooper tasked with chipping down Guild ceramic walls.',
  torch_skirmisher: 'Swift raider runner carrying pitch torches to flush out backline casters.',
  kiln_crusher: 'Heavy mauler clad in slag-iron plates built to cave in unwarded shields.',
  cinder_marksman: 'Parapet bowman sighting fiery arrows down kiln courtyard sightlines.',
  soot_sapper: 'Smoke-cloaked saboteur rigging active vents with volatile soot charges.',
  slag_lancer: 'Bridge-guard pikeman thrusting molten-tipped spears two tiles ahead.',
  bellows_hound: 'Swift furnace-bred pursuit beast hunting isolated or wounded Guild units.',
  glaze_breaker: 'Siege breaker wielding resonant hammers tuned to shatter Celadon walls.',
  char_crossbow: 'Armored arbalestier anchoring Act II/III sniper towers.',
  crucible_guard: 'Heavy elite sentinel protecting boss thrones behind thick slag plating.',
  pyre_bomber: 'Lobbing pitch grenadier punishing clustered formations behind walls.',
  shard_reaver: 'Dual-bladed ceramic assassin bounding across chasms to pressure healers.',
  soot_overseer: 'Tyrant of Soot Lock commanding pressurized foundry vents and cinder escorts.',
  molten_colossus: 'Colossal slag-forged titan whose seismic slams cleave vaults into magma fissures.',
  slag_matriarch: 'High-speed Grand Kiln sovereign drowning glazed causeways in corrosive slag.',
  grand_kiln_warden: 'Apex guardian of the Grand Crucible Throne and keeper of the three great gates.',
};

export function formatSectorBriefing(sectorNumber, campaign) {
  const num = Math.max(1, Math.min(24, Number(sectorNumber) || 1));
  const entry = SECTOR_BRIEFINGS[num] || SECTOR_BRIEFINGS[1];
  const sealedCount = Object.values(campaign?.sealedGates || {}).filter(Boolean).length;
  return {
    sectorNumber: num,
    title: entry.title,
    actLabel: entry.actLabel,
    briefing: entry.briefing,
    openingPlan: entry.openingPlan,
    elevationNote: entry.elevationNote,
    wallAnchor: entry.wallAnchor,
    counterplayTip: entry.counterplayTip,
    surgeWarning: entry.surgeWarning,
    sealedSummary: sealedCount > 0 ? `${sealedCount} Gate(s) Sealed` : 'All Gates Open',
  };
}

export function getSectorTacticalPlaybook(sectorNumber) {
  const num = Math.max(1, Math.min(24, Number(sectorNumber) || 1));
  const entry = SECTOR_BRIEFINGS[num] || SECTOR_BRIEFINGS[1];
  return {
    sectorNumber: num,
    ...entry,
    doctrine: ELEVATION_AND_COVER_DOCTRINE,
  };
}

export function formatMissAuditCommentary(reasonKey, context = {}) {
  const tpl = MISS_AUDIT_TEMPLATES[reasonKey] || MISS_AUDIT_TEMPLATES.evasion_dodge;
  return tpl
    .replace('{attacker}', context.attacker || 'Raider')
    .replace('{defender}', context.defender || 'Warden')
    .replace('{roll}', String(context.roll ?? 78))
    .replace('{threshold}', String(context.threshold ?? 56));
}

export function getBossPhase2Callout(bossId, sectorNumber = 16) {
  const data = BOSS_PHASE2_WARNINGS[bossId] || BOSS_PHASE2_WARNINGS.molten_colossus;
  return { ...data, bossId, sectorNumber };
}

export function formatVictoryGradeRemark(grade = 'S', biome = 'terrace', stats = {}) {
  const tier = VICTORY_GRADE_REMARKS[grade] || VICTORY_GRADE_REMARKS.A;
  const baseLine = tier[biome] || tier.terrace;
  const walls = stats.wallsBaked || 0;
  const shatters = stats.shatters || 0;
  return `${baseLine} (${walls} Walls Baked · ${shatters} Shatters)`;
}

export function buildDetailedVictoryAudit(state, biome = 'terrace') {
  const turns = state?.turnNumber || 1;
  const par = Math.max(4, (state?.maxTurns || 10) - 4);
  const grade = turns <= par ? 'S' : turns <= par + 2 ? 'A' : turns <= par + 4 ? 'B' : 'C';
  const sealedCount = Object.values(state?.campaign?.sealedGates || {}).filter(Boolean).length;
  const gateSummary = CAMPAIGN_VICTORY_AUDIT_TEMPLATES.gateSealSummaries[Math.min(3, sealedCount)];
  return {
    grade,
    remark: formatVictoryGradeRemark(grade, biome, state?.stats || {}),
    gateSummary,
    mvpNote: CAMPAIGN_VICTORY_AUDIT_TEMPLATES.mvpCommendations[state?.activeUnitId] || CAMPAIGN_VICTORY_AUDIT_TEMPLATES.mvpCommendations.stoker,
  };
}

export function getRosterLoreById(entityId) {
  return ROSTER_LORE_ENTRIES[entityId] || 'Veteran Slipglaze combatant trained in ceramic warfare.';
}

export const BRIEFINGS_CATALOG = {
  sectors: SECTOR_BRIEFINGS,
  terrainManual: TERRAIN_TACTICAL_MANUAL,
  elevationDoctrine: ELEVATION_AND_COVER_DOCTRINE,
  missTemplates: MISS_AUDIT_TEMPLATES,
  bossWarnings: BOSS_PHASE2_WARNINGS,
  unitPositioning: UNIT_POSITIONING_GUIDE,
  victoryGrades: VICTORY_GRADE_REMARKS,
  victoryAuditTemplates: CAMPAIGN_VICTORY_AUDIT_TEMPLATES,
  rosterLore: ROSTER_LORE_ENTRIES,
};
