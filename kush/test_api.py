import urllib.request
import json
import time

BASE_URL = 'http://localhost:5000'

def request(path, method='GET', data=None, headers=None):
    if headers is None:
        headers = {}
    url = BASE_URL + path
    encoded_data = json.dumps(data).encode('utf-8') if data else None
    if encoded_data and 'Content-Type' not in headers:
        headers['Content-Type'] = 'application/json'

    req = urllib.request.Request(url, data=encoded_data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            return response.status, json.loads(res_body) if res_body else {}
    except urllib.error.HTTPError as e:
        res_body = e.read().decode('utf-8')
        return e.code, json.loads(res_body) if res_body else {}

def run_tests():
    print("==========================================")
    print("STARTING API INTEGRATION & SECURITY TESTS")
    print("==========================================")

    # 1. Test Visit Tracking
    status, res = request('/api/analytics/visit', method='POST')
    assert status == 200, f"Visit track failed: {status} {res}"
    print(f"[PASS] Real Web Visit tracked successfully. Total visits: {res.get('visits')}")

    # 2. Test Invalid Admin Login (Must return HTTP 401 & "Invalid user or pass")
    status, res = request('/api/admin/login', method='POST', data={'username': 'hacker', 'password': 'wrongpassword'})
    assert status == 401, f"Expected status 401 for bad admin login, got {status}"
    assert res.get('message') == 'Invalid user or pass', f"Expected message 'Invalid user or pass', got '{res.get('message')}'"
    print(f"[PASS] Unauthorized Admin Login blocked with exact message: '{res.get('message')}'")

    # 3. Test Valid Admin Login
    status, res = request('/api/admin/login', method='POST', data={'username': 'kushsheta', 'password': 'SHETAKUSH@@2009'})
    assert status == 200 and res.get('success') == True, f"Admin login failed: {res}"
    admin_token = res.get('token')
    print(f"[PASS] Admin Authentication succeeded for kushsheta. Token acquired.")

    # 4. Test Admin Customizing Tier Names, Course Title, Subtitle, Demo Video & Prices
    custom_title = "Kush Sheta VIP Elite Masterclass"
    custom_subtitle = "Master high-ticket client acquisition and scale to 7-figures."
    custom_demo_video = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    custom_poster_url = "https://example.com/custom_course_poster.jpg"
    custom_std_name = "Starter Framework Tier"
    custom_vip_name = "Elite VIP Coaching"

    status, res = request('/api/admin/settings', method='POST', data={
        'courseTitle': custom_title,
        'courseSubtitle': custom_subtitle,
        'demoVideoUrl': custom_demo_video,
        'planStdName': custom_std_name,
        'planVipName': custom_vip_name,
        'upiId': 'kushsheta.official@upi',
        'priceStandard': '3999',
        'priceStandardOrig': '8999',
        'priceVip': '6999',
        'priceVipOrig': '12999',
        'coursePosterUrl': custom_poster_url
    }, headers={'Authorization': admin_token})
    assert status == 200, f"Admin settings update failed: {res}"
    print(f"[PASS] Admin updated Tier Names ('{custom_std_name}' & '{custom_vip_name}'), Course Title, Subtitle & Prices.")

    # 5. Verify Public Payment & Course Info Endpoint Reflects New Tier Names & Settings
    status, res = request('/api/payment/info', method='GET')
    assert status == 200, f"Payment info fetch failed: {res}"
    assert res.get('courseTitle') == custom_title, f"Expected title {custom_title}, got {res.get('courseTitle')}"
    assert res.get('planStdName') == custom_std_name, f"Expected Tier 1 name {custom_std_name}, got {res.get('planStdName')}"
    assert res.get('planVipName') == custom_vip_name, f"Expected Tier 2 name {custom_vip_name}, got {res.get('planVipName')}"
    assert res.get('priceStandard') == '3999', f"Expected standard price 3999, got {res.get('priceStandard')}"
    assert res.get('priceVip') == '6999', f"Expected VIP price 6999, got {res.get('priceVip')}"
    print(f"[PASS] Public Website & Payment Page dynamically load Admin Tier Names, Course Title & Prices!")

    # 6. Test User Signup with Custom Tier Name (Pending Status)
    test_username = f"kush_student_{int(time.time())}"
    status, res = request('/api/auth/signup', method='POST', data={
        'username': test_username,
        'email': f"{test_username}@example.com",
        'password': 'pass123word',
        'plan': custom_vip_name,
        'utr': '998877665544'
    })
    assert status == 201, f"User signup failed: {res}"
    user_id = res['user']['id']
    assert res['user']['status'] == 'pending', f"New user should be pending, got {res['user']['status']}"
    print(f"[PASS] User registration successful. Status is 'pending' for user '{test_username}'. Plan: '{custom_vip_name}'")

    # 7. Test Admin Approve User Request
    status, res = request('/api/admin/approve', method='POST', data={'userId': user_id}, headers={'Authorization': admin_token})
    assert status == 200, f"Approval failed: {res}"
    print(f"[PASS] Admin approved user request for '{test_username}'.")

    # 8. Test User Login (After Approval) -> Must now be approved!
    status, res = request('/api/auth/login', method='POST', data={
        'identifier': test_username,
        'password': 'pass123word'
    })
    assert status == 200, f"User re-login failed: {res}"
    assert res['user']['status'] == 'approved', f"User should now be approved, got {res['user']['status']}"
    print(f"[PASS] User status updated to 'approved'. Access to Course Dashboard unlocked!")

    print("\n==========================================")
    print("ALL API, TIER NAME, COURSE TITLE & APPROVAL TESTS PASSED!")
    print("==========================================")

if __name__ == '__main__':
    run_tests()
