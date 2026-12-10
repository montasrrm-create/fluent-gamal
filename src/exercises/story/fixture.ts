// Sample data for this type: used by the unit tests, the gallery page and the Playwright layout check.
// Kept LONG on purpose (several paragraphs, long linked phrases, a long title) so wrapping problems show in the gallery.
import type { StoryData } from "./kind";

const text = `Mona had always been [stubborn]. When her grandmother told her that nobody in the family had ever opened a shop, Mona smiled politely and decided, right there at the dinner table, that she would be the first one to [give it a try|give something a try].

For three months she [saved up|save up] every pound she earned from tutoring the neighbours' children. She [found out|find out] that the old bakery on the corner was for rent, and that the owner was willing to [negotiate] if she paid six months in advance. It was a huge [risk], and her friends kept asking her whether she had really thought it through.

The first week was a disaster. The oven broke, the delivery van never came, and a [competitor|competitor] across the street suddenly started selling bread at half the price. Mona sat on the floor of the empty shop and almost decided to [give up]. Then she remembered her grandmother's words: a small step every day is still a step.

So she [came up with|come up with] a new plan. Instead of competing on price, she baked the [crunchy] sesame bread her grandmother used to make, the one nobody else in the neighbourhood knew how to bake anymore. She gave free samples to everyone who walked past, and she wrote the old family recipe on a small card next to the till.

By the end of the year, people were standing in line outside the shop before it opened. Mona never became rich, but she [turned out|turn out] to be exactly what her grandmother had hoped for: [brave], patient, and a little bit [stubborn].`;

export const fixture: StoryData = {
  title: "Mona and the Bakery on the Corner: How a Stubborn Girl Turned an Old Family Recipe into a Business",
  text,
  glossary: [
    ["stubborn", "عنيد / راسه ناشفة"],
    ["give something a try", "يجرّب حاجة"],
    ["save up", "يحوّش فلوس"],
    ["find out", "يكتشف / يعرف معلومة جديدة"],
    ["negotiate", "يتفاوض / يفاصل"],
    ["risk", "مخاطرة"],
    ["competitor", "منافس"],
    ["give up", "يستسلم / يبطّل"],
    ["come up with", "يطلع بفكرة"],
    ["crunchy", "مقرمش"],
    ["turn out", "يطلع في الآخر / يتضح إن"],
    ["brave", "شجاع"],
  ],
};
