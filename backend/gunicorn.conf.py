# Read automatically because the service starts in this folder.
# Waiting for Razorpay must not hold up other customers or the webhook.
workers = 2
threads = 4
timeout = 60
