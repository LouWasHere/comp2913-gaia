from flask import (
    Flask,
    render_template,
    url_for,
    request,
    jsonify,
    Blueprint,
    session,
    request,
    Response,
    abort,
    g,
)
import logging
import stripe
import sys
from datetime import date
from db import get_db

app = Flask(__name__)

logging.basicConfig(filename="stripe.log", level=logging.INFO)
logger = logging.getLogger(__name__)
stripe.api_key = "sk_test_51OpZ5hDtEc8fcmfdlBkhkophmafVCHOOyUpFjYOTTZHL3D5JptKkQ4x5M95kZXlVuVFgFpWSDDc8HZ2DPmYAy45a00e5Yk9jmR"
endpoint_secret = "whsec_VrXzMTxnnAZeetmIyhQsXcRCDMnBtFhK"

# creates a blueprint to that can be imported into the main app
bp = Blueprint("stripe", __name__)

session_user_id = None

# creates route that is called in Pricing.js


@bp.route("/cancel-subscription", methods=["POST"])
def cancel_subscription():
    user_id = session["user_id"]
    db = get_db()
    result = db.execute(
        "SELECT subscription_id FROM user_table WHERE user_id = :user_id;",
        {"user_id": user_id},
    ).fetchone()
    if result is None:
    
        return jsonify({"error": "No subscription found for this user"}), 400
    
    else:
        subscription_id = result[0]
        stripe.Subscription.delete(subscription_id)
        db.execute(
            "UPDATE user_table SET membership_type = 0, subscription_id = NULL, subscription_start_date = NULL WHERE user_id = :user_id;",
            {"user_id": user_id},
        )
    db.commit()

    return jsonify({"success": "Subscription cancelled"}), 200



@bp.route("/create-checkout-session", methods=["POST"])
def create_checkout_session():
    # gets the priceId from the request
    data = request.get_json()
    price_id = data["selectedPriceId"]
    print("1")
    # get the user id from the session variables
    global session_user_id
    session_user_id = session["user_id"]
    
    # creates a checkout session wit
    # print the priceId
    checkout = stripe.checkout.Session.create(
        payment_method_types=["card"],
        line_items=[
            {
                "price": price_id,
                "quantity": 1,
            }
        ],
        mode="subscription",
        # redirects to these urls after checkout
        success_url="http://localhost:80/",
        cancel_url="http://localhost:80/",
    )
    return jsonify({"id": checkout["id"]}), 200


# this is the webhook that lets us execute code when a checkout session is completed


@bp.route("/webhook", methods=["POST"])
def webhook():
    # check if request is too large as this could cause problems
    if request.content_length > 1024 * 1024:
        print("Request too large")
        abort(400)

    payload = request.get_data()

    sig_header = request.environ.get("HTTP_STRIPE_SIGNATURE")

    # stripe webhook endpoint secret
    event = None

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, endpoint_secret)

    # check validity of payload and signature
    except ValueError as e:
        print("invalid payload", file=sys.stderr)
        return {}, 400
    except stripe.error.SignatureVerificationError as e:
        print("invalid signature error")
        return {}, 400

    if event["type"] == "checkout.session.completed":
        checkout = event["data"]["object"]

        # 0 = free, 1500 = pro , 2900 = enterprise
        price_map = {"0": 1, "1500": 2, "2900": 3}

        # gets the plan_num for database
        plan_num = price_map.get(str(checkout["amount_total"]))

        sub = str(checkout["subscription"])
        subStartDate = str(date.today())

        user_id = session_user_id
        db = get_db()
        print(user_id, plan_num, sub, subStartDate)

        # add that membership to user in user db
        db.execute(
            "UPDATE user_table SET membership_type = ?, subscription_id = ?, subscription_start_date = ? WHERE user_id = ?",
            (plan_num, sub, subStartDate, user_id),
        )
        # "UPDATE user_table SET membership_type = ? WHERE user_id = ?", (plan_num, user_id))
        db.commit()
    return {}
