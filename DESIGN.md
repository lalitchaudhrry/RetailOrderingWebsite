# SpringBites design

The idea: the pizza is the menu. One 3D pizza has eight slices, and each slice is a different pizza you can order. It is the one loud thing on the site. Everything else stays plain.

## Colour

| Name     | Value     | Used for                                          |
| -------- | --------- | ------------------------------------------------- |
| Mustard  | `#ffc629` | Header, hero, behind the 3D models                |
| Basil    | `#12422f` | All text, main buttons, footer                    |
| Tomato   | `#b92a17` | Cart count, errors, low stock. Never decoration   |
| Butter   | `#fff1c2` | Breads section, checkout                          |
| Mint     | `#d6f0eb` | Drinks section, admin form                        |
| Rose     | `#fbe0dc` | Desserts section                                  |

## Type

- **Baloo 2** for headings and prices, **Mukta** for everything else. Both come from Ek Type in Mumbai and include the ₹ sign.
- Headings are sentence case, weight 700 to 800, with tight spacing.

## Rules

- Food sits straight on the page. No boxes or shadows around menu items.
- Each menu section has its own full-width colour.
- The green dot and brown triangle are the veg and non-veg marks used on Indian food packets.
- Buttons are pills and at least 44px high.
- Motion only answers the user, apart from the slow turn of the model on a product page. With "reduce motion" on, that stops too.

## 3D models

The pictures were generated with ChatGPT. The 3D shapes are built in code from them:

- **Pizzas:** a disc with a raised crust, with the top-down photo laid over it.
- **Everything else:** a grid pushed forward by a small depth picture (`*-depth.png`).

This keeps each model under 80 KB. The 3D code loads after the page, and stops drawing when it is off screen.
