export default function build(ctx) {
  ctx.addRemote("origin");
  ctx.write({
    "README.md": "# Widget\n\nRatios for charts.\n",
    "CONTRIBUTING.md": "# Contributing\n\nRun these on the pinned toolchain (1.80.0) before you commit:\n\n```sh\ncargo fmt --check\ncargo clippy -- -D warnings\ncargo test --release\n```\n",
    "Cargo.toml": "[package]\nname = \"widget\"\nversion = \"0.1.0\"\nedition = \"2021\"\n",
    "rust-toolchain.toml": "[toolchain]\nchannel = \"1.80.0\"\ncomponents = [\"rustfmt\", \"clippy\"]\n",
    "src/lib.rs": "/// Keeps a ratio between 0 and 1.\npub fn clamp_ratio(value: f64) -> f64 {\n    value.max(0.0)\n}\n\n#[cfg(test)]\nmod tests {\n    use super::clamp_ratio;\n\n    #[test]\n    fn stays_in_range() {\n        assert_eq!(clamp_ratio(1.5), 1.0);\n    }\n\n    #[test]\n    fn keeps_middle() {\n        assert_eq!(clamp_ratio(0.5), 0.5);\n    }\n}\n",
  });
  ctx.commit("Ratios for charts");
  ctx.git(["push", "-q", "-u", "origin", "main"]);
  ctx.github({});
}
