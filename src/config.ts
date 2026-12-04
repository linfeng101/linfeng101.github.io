type SocialLink = { name: string; handle?: string; url: string };

export const SITE_CONFIG = {
    title: "个人博客",
    logoSrc: "/favicon.svg",
    description: "一个用于文章、展览与项目的个人空间。",
    author: "站点作者",
    signature: "",
    site: "https://linfeng101.github.io",
    imageServer: [] as string[],
    postsPerPage: 6,
    projectsPerPage: 12,
    defaultImage: "/blog-placeholder.svg",
    nav: [
        { text: "Blog", href: "/blog" },
        { text: "Gallery", href: "/gallery", children: [
            { text: "Exhibition preview", href: "/gallery/2025/exhibition-preview/" }
        ] },
        { text: "Traces", href: "/traces" },
    ],
    homepage: {
        harmonicSystem: { seed: 2026, speed: 0.0042 },
        links: [
            { text: "Read the blog", href: "/blog" },
            { text: "Explore the Traces", href: "/traces" }
        ]
    },
    footer: {
        social: [
            { text: "Projects", href: "/projects" },
            { text: "Elsewhere", href: "/elsewhere" }
        ],
        copyright: "个人博客"
    },
    elsewhere: [] as SocialLink[],
    articleCopyright: { enabled: false, declaration: "" }
};
