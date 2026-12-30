# SpringBites design

The idea: dinner arrives in a brown paper bag, and you tear it open. The home page is a kraft bag that rips across the screen and shows a 3D pizza inside. Paper runs through the rest of the site too: torn edges between sections, a printed receipt for the cart, stamps on orders.

## Colour

| Name    | Value     | Used for                                                        |
| ------- | --------- | --------------------------------------------------------------- |
| Kraft   | `#c99b62` | The bag: header, hero, breads section, cart and orders          |
| Ink     | `#1a120b` | Text, buttons, grid lines, footer                               |
| Chilli  | `#c8141b` | Inside the bag, behind the 3D models, desserts, stamps, errors  |
| Lime    | `#c8f542` | One highlight at a time: "dinner", cart count, hover, drinks    |
| Receipt | `#ffffff` | Pizza section, receipts, forms                                  |

Text on chilli is always white. Ink on chilli is too low in contrast.

## Type

- **Schibsted Grotesk** at weight 800 to 900 for headings, tight spacing. The same font at normal weight for text.
- **DM Serif Display Italic** for one word in a headline, a little larger than the words around it.
- **Sometype Mono** on receipts only.

All three are open source and are served from our own site. Schibsted Grotesk and Sometype Mono have the ₹ sign. DM Serif Display does not, so never set a price in it.

## Layout

- The menu is a ruled grid. The first dish of each section gets a cell four times the size, and the section name has a cell of its own.
- Each section is printed on its own paper, with a torn edge where it meets the one before.
- Corners are square. No shadows and no rounded cards.
- Buttons are at least 44px high.
- The green dot and brown triangle are the veg and non-veg marks used on Indian food packets.

## Motion

GSAP does the page motion, and the 3D scene does its own.

| Where        | What happens                                                        |
| ------------ | ------------------------------------------------------------------- |
| Home         | The bag strains, rips from left to right, and the pizza spins up    |
| Scrolling    | The two halves pull further apart, the big dish in each section rolls |
| Add to cart  | The food flies into the bag in the header, and the bag shakes       |
| Cart         | The receipt prints out line by line                                 |
| Orders       | The status is stamped on                                            |
| Log in       | A hand drops in with a slice and the cheese stretches               |

- Only position, rotation and size are animated in the big scenes, so phones stay smooth.
- Buttons work while things are moving, and scrolling is never locked.
- With "reduce motion" on, every page opens in its finished state.
- The admin page has no effects.

## Pictures and 3D models

The pictures were generated with ChatGPT and cut out. The 3D shapes are built in code from them:

- **Pizzas:** a disc with a raised crust, with the top-down photo laid over it.
- **Everything else:** a grid pushed forward by a small depth picture (`*-depth.png`).

The 3D code loads after the page, and stops drawing when it is off screen.
