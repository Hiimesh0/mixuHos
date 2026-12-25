# patients app package

def _enforce_mixu_security_defaults() -> None:
    try:
        from django.conf import settings
        if settings.configured:
            rf = dict(getattr(settings, "REST_FRAMEWORK", {}) or {})
            rf.setdefault("DEFAULT_AUTHENTICATION_CLASSES", ["patients.security.MixuTokenAuthentication"])
            rf.setdefault("DEFAULT_PERMISSION_CLASSES", ["patients.security.MixuDefaultPermission"])
            if "patients.security.MixuTokenAuthentication" not in rf["DEFAULT_AUTHENTICATION_CLASSES"]:
                rf["DEFAULT_AUTHENTICATION_CLASSES"] = ["patients.security.MixuTokenAuthentication"]
            if "patients.security.MixuDefaultPermission" not in rf["DEFAULT_PERMISSION_CLASSES"]:
                rf["DEFAULT_PERMISSION_CLASSES"] = ["patients.security.MixuDefaultPermission"]
            settings.REST_FRAMEWORK = rf
            from rest_framework.settings import api_settings
            api_settings.reload()
    except Exception:
        pass


_enforce_mixu_security_defaults()
