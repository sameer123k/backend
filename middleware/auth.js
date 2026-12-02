const jwt = require('jsonwebtoken');

module.exports = function requireAuth(req, res, next) {
    const authorization = req.headers.authorization || '';
    const bearerToken = authorization.startsWith('Bearer ')
        ? authorization.slice(7)
        : null;
    const token = bearerToken || req.body?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.Secrek_key_is);
        req.auth = decoded;
        req.token = token;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};
