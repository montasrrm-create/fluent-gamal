import { fileName, visualRuns } from "./pdf";

describe("a name on the PDF certificate", () => {
  it("reads in its own direction: an Arabic name from the right, an English one from the left", () => {
    expect(visualRuns("Gamal Ahmed")).toEqual(["Gamal Ahmed"]);
    expect(visualRuns("جمال أحمد")).toEqual(["جمال أحمد"]);
    expect(visualRuns("جمال Ahmed الشريف")).toEqual(["الشريف", "Ahmed", "جمال"]);
    expect(visualRuns("Gamal أحمد")).toEqual(["Gamal", "أحمد"]);
  });
  it("gives a file name a CV folder can keep", () => {
    expect(fileName(" Gamal  Ahmed ")).toBe("FluentVibes-Certificate-Gamal-Ahmed.pdf");
    expect(fileName("a/b:c")).toBe("FluentVibes-Certificate-abc.pdf");
    expect(fileName("")).toBe("FluentVibes-Certificate.pdf");
  });
});
