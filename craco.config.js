module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Disable SVGO in CSS minimizer to prevent SVG corruption in production build
      const cssMinimizer = webpackConfig.optimization.minimizer.find(
        (minimizer) =>
          minimizer.constructor.name === 'CssMinimizerPlugin'
      );

      if (cssMinimizer) {
        cssMinimizer.options.minimizerOptions = {
          preset: ['default', { svgo: false }],
        };
      }

      return webpackConfig;
    },
  },
};
