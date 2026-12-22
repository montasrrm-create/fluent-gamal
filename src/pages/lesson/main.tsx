// The lesson page: builds the services once and shows the lesson named in ?id=.
import { render } from "preact";
import "../../styles/tokens.css";
import "../../styles/base.css";
import { createServices } from "@services/app";
import { LessonPage } from "./LessonPage";

const services = createServices("rebuild");
const id = new URLSearchParams(location.search).get("id") ?? "";
const root = document.getElementById("app");
if (root) render(<LessonPage services={services} id={id} />, root);
