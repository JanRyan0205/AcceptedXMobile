module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@": "./src",
            "@/assets": "./src/assets",
            "@/components": "./src/components",
            "@/contexts": "./src/contexts",
            "@/hooks": "./src/hooks",
            "@/layouts": "./src/layouts",
            "@/pages": "./src/pages",
            "@/routes": "./src/routes",
            "@/services": "./src/services",
            "@/styles": "./src/styles",
            "@/utils": "./src/utils",
            "@/constants": "./src/constants",
            "@/mockData": "./src/mockData",
          },
        },
      ],
      "react-native-reanimated/plugin",
    ],
  };
};