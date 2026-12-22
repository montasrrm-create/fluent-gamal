import { fireEvent, render, screen } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "./capabilities";
import { MicNote } from "./MicNote";

const show = (prepareListening: typeof NO_DEVICE.prepareListening) =>
  render(<CapabilitiesProvider value={{ ...NO_DEVICE, prepareListening }}><MicNote problem="download" /></CapabilitiesProvider>);

test("nothing is fetched before the learner agrees; then the progress, then «جاهزة»", async () => {
  let finish: (ok: boolean) => void = () => undefined;
  const prepare = vi.fn((onProgress: (n: number) => void) => { onProgress(0.4); return new Promise<boolean>(r => { finish = r; }); });
  show(prepare);
  expect(screen.getByText(/35 ميجا/)).toBeTruthy();
  expect(prepare).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("حمّلها"));
  expect((await screen.findByRole("progressbar")).getAttribute("aria-valuenow")).toBe("40");
  finish(true);
  await screen.findByText(/جاهزة/);
});

test("a failed download says so and can be tried again", async () => {
  show(() => Promise.reject(new Error("x")));
  fireEvent.click(screen.getByText("حمّلها"));
  await screen.findByText(/ماكملش/);
  expect(screen.getByText("جرّب تاني")).toBeTruthy();
});
