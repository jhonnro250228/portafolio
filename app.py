from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.errorhandler(404)
def page_not_found(e):
    return render_template("index.html"), 404


if __name__ == "__main__":
    # Configuración para desarrollo local
    app.run(debug=True, port=8080)
