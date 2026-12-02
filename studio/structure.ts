import type { StructureResolver } from "sanity/structure";

const sections = [
  ["start-here", "Start Here"],
  ["news", "News"],
  ["guides", "Guides"],
  ["distros", "Distros"],
  ["apps", "Apps"],
  ["deep-dives", "Deep Dives"],
] as const;

export const structure: StructureResolver = (S) =>
  S.list()
    .title("FossNoobs")
    .items([
      S.listItem()
        .title("All posts")
        .child(S.documentTypeList("post").title("All posts").defaultOrdering([{ field: "date", direction: "desc" }])),
      S.listItem()
        .title("Drafts to review")
        .child(
          S.documentList()
            .title("Drafts to review")
            .filter('_type == "post" && (_id in path("drafts.**") || hidden == true)')
            .defaultOrdering([{ field: "date", direction: "desc" }]),
        ),
      S.listItem()
        .title("By section")
        .child(
          S.list()
            .title("Sections")
            .items(
              sections.map(([value, title]) =>
                S.listItem()
                  .title(title)
                  .child(
                    S.documentList()
                      .title(title)
                      .filter('_type == "post" && section == $s')
                      .params({ s: value })
                      .defaultOrdering([{ field: "date", direction: "desc" }]),
                  ),
              ),
            ),
        ),
      S.divider(),
      S.listItem().title("Site pages").child(S.documentTypeList("page").title("Site pages")),
    ]);
