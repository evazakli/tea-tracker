from .crud import make_crud_blueprint
from . import reports, excel_io


def register_routes(app):
    # Basit CRUD tabloları - her biri aynı örüntüyü kullanır (bkz. crud.py)
    app.register_blueprint(make_crud_blueprint("gardens", "gardens"))
    app.register_blueprint(make_crud_blueprint("personnel", "personnel", ["is_active", "payment_type"]))
    app.register_blueprint(make_crud_blueprint("companies", "companies", ["type"]))
    app.register_blueprint(make_crud_blueprint("harvest_seasons", "harvest_seasons", ["year", "season_number"]))
    app.register_blueprint(make_crud_blueprint("garden_seasons", "garden_seasons", ["garden_id", "season_id", "is_completed"]))
    app.register_blueprint(make_crud_blueprint("tasks", "tasks", ["garden_season_id", "personnel_id", "status"]))
    app.register_blueprint(make_crud_blueprint("transport", "transport", ["task_id", "from_garden_id", "to_company_id"]))
    app.register_blueprint(make_crud_blueprint("sales", "sales", ["garden_season_id", "company_id"]))
    app.register_blueprint(make_crud_blueprint("expenses", "expenses", ["category"]))
    app.register_blueprint(make_crud_blueprint("incomes", "incomes", ["source"]))
    app.register_blueprint(make_crud_blueprint("pruning_activities", "pruning_activities", ["garden_id", "year"]))

    # Özel mantık gerektiren blueprint'ler
    app.register_blueprint(reports.bp)
    app.register_blueprint(excel_io.bp)
