
# FreshWise – Smart Food Shelf-Life & Storage Assistant

FreshWise is a web-based food management system designed to help users monitor food freshness, estimate remaining shelf life, manage food inventory, and discover suitable food storage recommendations.

## Project Overview

Food wastage often occurs when people forget expiry dates or do not follow suitable storage practices. FreshWise provides a simple dashboard to track food items and identify products that are fresh, approaching expiry, or expired.

The current freshness analysis uses a rule-based approach based on the entered expiry date.

## Features

- **Dashboard:** Displays total food items and freshness statistics.
- **Food Inventory:** Add, view, edit, and delete food records.
- **Freshness Predictions:** Estimates remaining shelf life using expiry dates.
- **Storage Recommendations:** Provides storage suggestions for different food categories.
- **Expiry Notifications:** Highlights expired food items.
- **Food Analytics:** Visualizes food freshness distribution.

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript
- Chart.js

### Backend
- Python
- Flask
- Flask-CORS
- SQLite

### Data Processing and Machine Learning Preparation
- NumPy
- Pandas
- Scikit-learn
- Joblib

*Note: The current freshness classification is rule-based. A trained machine-learning prediction model is not yet integrated into the application.*

## Project Structure

```text
Smart_Food_Shelf_Life_Assistant/
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── assets/
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── models.py
│   ├── routes.py
│   └── services/
├── ml/
│   ├── dataset/
│   ├── saved_model/
│   ├── train_model.py
│   └── preprocess.py
├── requirements.txt
├── test_api.py
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/JainathulShifana0507/Smart_Food_Shelf_Life_Assistant.git
```

2. Navigate to the project folder:

```bash
cd Smart_Food_Shelf_Life_Assistant
```

3. Install the required Python packages:

```bash
pip install -r requirements.txt
```

4. Start the Flask backend:

```bash
cd backend
python app.py
```

5. Open the frontend using VS Code Live Server by opening `frontend/index.html`.

The application uses a local SQLite database that is initialized by the backend.

## Freshness Classification

| Condition | Classification |
|---|---|
| More than 2 days remaining | Fresh |
| 0–2 days remaining | Expiring Soon |
| Expiry date has passed | Expired |

## Future Enhancements

- Integrate a trained machine-learning model for improved shelf-life estimation.
- Introduce smart notifications and reminders.
- Explore IoT-based temperature and humidity monitoring.
- Extend expiry tracking to personal-care products.

## Disclaimer

FreshWise provides estimated freshness information based on entered or estimated expiry dates. It does not verify food safety. Always follow product labels and appropriate food-safety practices.

## Author

**Jainathul Shifana S.**

GitHub: [JainathulShifana0507](https://github.com/JainathulShifana0507)

---

*FreshWise – Smart Food Shelf-Life & Storage Assistant*
