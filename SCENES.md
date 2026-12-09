# SEEDS OF LOVE: scene layout

Twelve scenes on the main path, four endings. Scenes 1 and 2 are built; scene 3 is partly built.

## 1. Auntie Mollie (`commercial_mountain.png`), built
- **Key exposition:** Every household depends on a leased Covenant incubator. Seed arrives dormant and must be paid for ("purified") every season. Storms have ruined Mollie's harvest; she cannot afford next season's purification.
- **Key objective:** Show the dependency through one person in trouble.
- **Key options:** [You can hear the distant thunder.] (in-text action) · [Head home.]

## 2. The porch (`commercial_house.webp`), built
- **Key exposition:** The GREEN MAN is a Green, the village's Covenant technician, and is still going broke. Heritage Recovery pays well for old seed. Mother went "mountain-mad" years ago.
- **Key objective:** Plant the three hooks: money, Mollie's fate, the mother.
- **Key options:** [Sit and daydream on the porch.] (moment) · [Head in.]

## 3. The letter (`commercial_interior.png`), partly built
- **Key exposition:** Under the floorboard, a letter from mother: the seeds inside need no purification; she did not go mad, she went over the mountain. Then the incubator wakes: UNREGISTERED GENETIC MATERIAL DETECTED. HERITAGE RECOVERY REWARD: ARREARS CLEARED, ONE NEIGHBOUR'S SEASON PURIFIED.
- **Key objective:** The central choice from the splash text, with a real cost on both sides: selling feeds Mollie this winter.
- **Key options:** [Pry up a floorboard.] (action) · [Submit the letter.] goes to **Ending A** · [Hide the letter and go to the mountain.]

## 4. The foot of the mountain (`commercial_snow_mountain.png`)
- **Key exposition:** Covenant shown, not explained: a fence and a sign. "COVENANT SERVICE AREA ENDS. Unregistered genetic material beyond this point is a biohazard. Report sightings to Heritage Recovery." Covenant never claimed the mountain because no machine can farm it. "Mountain-mad" is what Covenant calls the people who leave.
- **Key objective:** Commit to the climb, knowing the system calls it madness.
- **Key options:** [Climb.] · [Turn back.] goes to **Ending B**

## 5. The climb (`snow_mountain_trees.webp`, dimming)
- **Key exposition:** Cold, short sentences. He carries nothing Covenant made except his coat.
- **Key objective:** Make the effort felt. Each click dims the image further, until he faints.
- **Key options:** [Keep climbing.] repeated three times (in-text action, the image darkens each time) · then the scene goes black.

## 6. The Plains People (`mountain_climbed.png`, not yet in the repo)
- **Key exposition:** He wakes on a high plateau (which is why they are called the Plains People). They found him in the snow. They save seed from every harvest, swap it between kitchens, replant it: everything the valley's contracts forbid. Mother lived here. She died two winters ago; her seed is in every kitchen.
- **Key objective:** Pay off the mother thread and show seed saving as a practice, not a paradise.
- **Key options:** [Ask about your mother.] (moment) · [Stay through the seasons.]

## 7. Three seasons (`mountain_climbed.png`)
- **Key exposition:** He learns to choose the best plants, dry and store their seed, swap and replant it. There are a dozen kinds of food. There is also a hungry month before harvest, a Covenant collector at the edge buying seed from a tired family, and a group called the Wall who want to close the paths and keep all this safe.
- **Key objective:** Make the free land real and flawed, and present the escapist option openly.
- **Key options:** [Stay behind the Wall.] goes to **Ending C** · [Take seed back down.]

## 8. The return (`commercial_snow_mountain.png`, then `commercial_interior.png`)
- **Key exposition:** He comes down in late autumn. Covenant has marked him mountain-mad: his incubator light is red and will stay red. Heritage Recovery makes the offer again, bigger: sell the Plains seed and eat this winter.
- **Key objective:** The second temptation, now with what he knows. Then spread the seed the way his mother did.
- **Key options:** [Sell the seed.] goes to **Ending A** · [Fold the seed into letters, one for every house.] (moment: he writes "Borrow, grow, return.")

## 9. Winter (black screen, moment)
- **Key exposition:** "The incubator's light stayed red all winter." He gave the seed away and kept none to eat.
- **Key objective:** The cost, caused by the system, not by the mountain. No violence; just a locked machine.
- **Key options:** [Continue.]
- **Screen text:** YOU DIED.

## 10. The freed house (`free_house.webp`)
- **Key exposition:** Auntie Mollie found him, and the letters. She planted hers. Others planted theirs. When the Stewards came, the whole village refused together, one unplugged incubator at a time, over several seasons. The first harvest was small. The second was not.
- **Key objective:** Joy that is collective, slow and earned, not a sudden revolt.
- **Key options:** [Visit the grave.]

## 11. The grave (`forest_grave.png`)
- **Key exposition:** His grave on the hill. In the distance, Covenant's city, still standing. Mollie leaves a folded letter of seed on the grave.
- **Key objective:** Mourning, and a reminder that Covenant still exists. The village is free, the world is not.
- **Key options:** [Leave a seed.] · [Look out over the valley.]

## 12. Ending: SEEDS OF LOVE (`free_mountain.png`)
- **Key exposition:** The valley green under the same mountain. Final line in the region of: *"Borrow, grow, return."*
- **Key objective:** Close the loop: the letter he found became the letters he sent.
- **Key options:** [PLAY AGAIN]

## Other endings
| Ending | From | Image | Content |
|--------|------|-------|---------|
| **A. Heritage Recovered** | Scene 3 or 8 | `commercial_mountain.png` | Mollie eats this winter. Next season's Covenant seed sack reads: *"Now with heritage drought tolerance."* His mother's seed, patented and sold back to him. |
| **B. Under the Floorboards** | Scene 4 | `commercial_interior.png` | He puts the letter back. Years later another Green pries up the same board. |
| **C. The Wall** | Scene 7 | `mountain_climbed.png` | He stays. The paths close. The plateau holds. Down in the valley, nothing changes. |

## How each part carries the critique
| Scene | Real-world parallel |
|-------|---------------------|
| 1, 2 | Seed bought fresh every season; patented seed cannot be replanted (*Bowman v. Monsanto*, 2013) |
| 3, 8, Ending A | Traditional seed turned into patented property (the Enola bean patent, 1999, rejected 2008) |
| 4 | Uncertified seed treated as contraband (Colombia, Resolution 970, 2010) |
| 6, 7 | Seed saving and swapping, the practice that patents restrict; seed libraries |
| 10 | Collective refusal (Resolution 970 suspended after the 2013 farmers' strike) |
| 11 | The system outlives one village |

## Engine work needed
- **Dimming (scene 5):** an action that darkens the picture step by step. A small addition to the in-text actions.
- **New image:** `mountain_climbed.png`.
- **Scene 9:** a black screen with no picture. The existing "moment" layout does this.
