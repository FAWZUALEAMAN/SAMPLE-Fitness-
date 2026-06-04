from flask import Flask, render_template

app = Flask(__name__, template_folder='../templates', static_folder='../static')

@app.route('/')
def home():
    return render_template('index.html', active_page='home')

@app.route('/workouts')
def workouts():
    return render_template('workouts.html', active_page='workouts')

@app.route('/nutrition')
def nutrition():
    return render_template('nutrition.html', active_page='nutrition')

# Required for Vercel
def handler(request):
    return app(request)

if __name__ == '__main__':
    app.run(debug=True)
