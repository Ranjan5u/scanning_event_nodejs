export const isAuthenticated = async (req, res, next) => {
    if (req.session && req.session.is_otp_verified) {
        // console.log("User is authenticated");
        return next();
    }
    // console.log("User session:", req.session);
    return res.redirect('/pass/report/login');
}
