import { Page } from "../../types";

export async function getPages(): Promise<Page[]> {
  return [
    {
      name: "home",
      path: "/",
    },
    {
      name: "agents",
      path: "/agents",
    },
    {
      name: "agents",
      path: "/tasks",
    },
  ];
}
