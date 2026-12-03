const devServerUtils = require('react-dev-utils/WebpackDevServerUtils');

process.env.HOST ||= '127.0.0.1';

// CRA 5 supplies no allowed host when binding to a specific address.
// Preserve the API proxy and give webpack-dev-server a valid host.
const prepareUrls = devServerUtils.prepareUrls;
devServerUtils.prepareUrls = (protocol, host, port, pathname) => {
  const urls = prepareUrls(protocol, host, port, pathname);
  return { ...urls, lanUrlForConfig: urls.lanUrlForConfig || 'localhost' };
};

require('react-scripts/scripts/start');
