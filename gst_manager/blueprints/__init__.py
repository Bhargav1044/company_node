from gst_manager.blueprints import api, cmp08, dashboard, gstr1, gstr4, gstr9


def register_blueprints(app) -> None:
    app.register_blueprint(dashboard.bp)
    app.register_blueprint(gstr1.bp)
    app.register_blueprint(gstr9.bp)
    app.register_blueprint(cmp08.bp)
    app.register_blueprint(gstr4.bp)
    app.register_blueprint(api.bp)
