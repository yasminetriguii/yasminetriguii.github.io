// Prints /resume/ to assets/Yasmine-Trigui-Resume.pdf. Run after a build: npm run resume
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const server = spawn("python3", ["-m", "http.server", "4100", "--directory", "_site"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1000));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:4100/resume/", { waitUntil: "networkidle" });
await page.pdf({ path: "assets/Yasmine-Trigui-Resume.pdf", preferCSSPageSize: true, tagged: true, outline: true });
await browser.close();
server.kill();
