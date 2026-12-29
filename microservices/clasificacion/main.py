if "." in (__package__ or ""):
    from ..training import create_app
else:
    from training import create_app

app = create_app("classification", "/api/classify-stream")
