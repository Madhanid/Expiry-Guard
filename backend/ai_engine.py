import pandas as pd
from sklearn.linear_model import LinearRegression
import numpy as np
from datetime import datetime, timedelta

class AIEngine:
    def __init__(self):
        self.model = LinearRegression()
        # Initial synthetic data for bootstrap: [DaysSinceStock, CategoryEncoded, WasteRiskScore]
        # Categories: 0 (Supermarket), 1 (Medical), 2 (Industry)
        X = np.array([[1, 0], [10, 0], [30, 0], [1, 1], [45, 1], [60, 1], [1, 2], [100, 2]])
        y = np.array([0.1, 0.5, 0.9, 0.05, 0.4, 0.8, 0.01, 0.3])
        self.model.fit(X, y)

    def predict_waste_risk(self, product):
        category_map = {'supermarket': 0, 'medical': 1, 'industry': 2}
        cat_idx = category_map.get(product.category.lower(), 0)
        
        days_until_expiry = (product.expiry_date - datetime.utcnow().date()).days
        
        # Simple heuristic + ML model prediction
        if days_until_expiry < 0:
            return 1.0 # 100% waste
        
        # Features: days until expiry (inverse relation to risk), category index
        risk = self.model.predict([[days_until_expiry, cat_idx]])[0]
        return float(np.clip(risk, 0, 1))

    def get_insights(self, products):
        if not products:
            return {"waste_forecast": 0, "critical_items": 0}
            
        forecast = sum(1 for p in products if (p.expiry_date - datetime.utcnow().date()).days < 7)
        return {
            "waste_forecast": forecast,
            "critical_items": [p.to_dict() for p in products if (p.expiry_date - datetime.utcnow().date()).days < 3]
        }
