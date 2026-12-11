import { authDomain, firebaseConfig } from "./config";

test("our two sites serve the auth pages themselves", () => {
  expect(authDomain("fluent-gamal.pages.dev")).toBe("fluent-gamal.pages.dev");
  expect(authDomain("dev.fluent-gamal.pages.dev")).toBe("dev.fluent-gamal.pages.dev");
});

test("anywhere else uses Firebase's domain", () => {
  for (const h of ["localhost", "127.0.0.1", "abc123.fluent-gamal.pages.dev", "fluent-gamal.pages.dev.evil.com", "x.dev.fluent-gamal.pages.dev"])
    expect(authDomain(h)).toBe("gamalwebsite.firebaseapp.com");
});

test("the config carries the old project values", () => {
  expect(firebaseConfig("localhost")).toEqual({
    apiKey: "AIzaSyC-7LdRq7zS9702NUwzy3picTAHnlS7E6g", authDomain: "gamalwebsite.firebaseapp.com",
    projectId: "gamalwebsite", appId: "1:938952471982:web:c7d63c134a65e6b042043f", messagingSenderId: "938952471982",
  });
});
