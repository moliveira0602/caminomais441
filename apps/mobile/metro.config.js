// Metro: inclui o pacote partilhado ../../packages (dados reais + domínio) sem workspaces npm.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
const packages = path.resolve(__dirname, "../../packages");
config.watchFolders = [packages];
config.resolver.extraNodeModules = { "@camino/data": path.join(packages, "data") };
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];
module.exports = config;
