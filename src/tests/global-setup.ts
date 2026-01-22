import { execSync } from "node:child_process";

const setup = async () => {
  execSync("npx prisma db push --accept-data-loss", { stdio: "inherit" });
};

export default setup;
