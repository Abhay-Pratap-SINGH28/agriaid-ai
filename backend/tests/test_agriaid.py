"""AgriAid backend API tests"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestHealthAndHistory:
    """Basic API health and history endpoints"""

    def test_api_root(self):
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data

    def test_get_history_empty_or_list(self):
        response = requests.get(f"{BASE_URL}/api/history")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_history_with_session(self):
        response = requests.get(f"{BASE_URL}/api/history?session_id=test-session-xyz")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_diagnosis_not_found(self):
        response = requests.get(f"{BASE_URL}/api/diagnosis/nonexistent-id-123")
        assert response.status_code == 404


class TestDiagnose:
    """POST /api/diagnose endpoint"""
    diagnosis_id = None

    def test_diagnose_with_leaf_image(self):
        """Test with a generated leaf image"""
        with open('/tmp/leaf_test.jpg', 'rb') as f:
            files = {'image': ('leaf.jpg', f, 'image/jpeg')}
            data = {'session_id': 'test-session-backend'}
            response = requests.post(
                f"{BASE_URL}/api/diagnose",
                files=files,
                data=data,
                timeout=120
            )

        print(f"Status: {response.status_code}")
        if response.status_code != 200:
            print(f"Response: {response.text[:500]}")

        assert response.status_code == 200
        result = response.json()

        # Verify all required fields
        assert "id" in result
        assert "crop_name" in result
        assert "disease_name" in result
        assert "confidence_score" in result
        assert "severity" in result
        assert "description" in result
        assert "chemical_treatments" in result
        assert "organic_remedies" in result
        assert "preventive_measures" in result
        assert "environmental_conditions" in result
        assert "urgency" in result

        # Validate field types/values
        assert isinstance(result["confidence_score"], int)
        assert 0 <= result["confidence_score"] <= 100
        assert result["severity"] in ["low", "medium", "high"]
        assert result["urgency"] in ["immediate", "within_week", "monitor"]
        assert isinstance(result["chemical_treatments"], list)
        assert isinstance(result["organic_remedies"], list)
        assert isinstance(result["preventive_measures"], list)
        assert len(result["chemical_treatments"]) >= 2
        assert len(result["organic_remedies"]) >= 2

        # Store ID for subsequent tests
        TestDiagnose.diagnosis_id = result["id"]
        print(f"Diagnosis created with id: {result['id']}, crop: {result['crop_name']}, disease: {result['disease_name']}")

    def test_get_diagnosis_by_id(self):
        """Verify diagnosis is retrievable after creation"""
        if not TestDiagnose.diagnosis_id:
            pytest.skip("No diagnosis ID available - previous test may have failed")
        response = requests.get(f"{BASE_URL}/api/diagnosis/{TestDiagnose.diagnosis_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == TestDiagnose.diagnosis_id

    def test_history_contains_diagnosis(self):
        """Verify created diagnosis appears in history"""
        if not TestDiagnose.diagnosis_id:
            pytest.skip("No diagnosis ID available")
        response = requests.get(f"{BASE_URL}/api/history?session_id=test-session-backend")
        assert response.status_code == 200
        data = response.json()
        ids = [d["id"] for d in data]
        assert TestDiagnose.diagnosis_id in ids

    def test_diagnose_no_image_returns_error(self):
        """POST without image should fail"""
        response = requests.post(f"{BASE_URL}/api/diagnose", data={'session_id': 'test'}, timeout=30)
        assert response.status_code == 422  # Unprocessable entity

    def test_delete_diagnosis(self):
        """Clean up created test diagnosis"""
        if not TestDiagnose.diagnosis_id:
            pytest.skip("No diagnosis to delete")
        response = requests.delete(f"{BASE_URL}/api/history/{TestDiagnose.diagnosis_id}")
        assert response.status_code == 200
        # Verify deleted
        get_response = requests.get(f"{BASE_URL}/api/diagnosis/{TestDiagnose.diagnosis_id}")
        assert get_response.status_code == 404
