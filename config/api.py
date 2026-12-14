import json

from django.core.paginator import Paginator
from django.http import JsonResponse


def ok(data, status=200):
    return JsonResponse({'success': True, 'data': data}, status=status)


def fail(status, code, message, fields=None):
    error = {'code': code, 'message': message, 'fields': fields or {}}
    return JsonResponse({'success': False, 'error': error}, status=status)


def read_json(request):
    try:
        data = json.loads(request.body or '{}')
    except ValueError:
        return None
    if not isinstance(data, dict):
        return None
    return data


def bad_json():
    return fail(400, 'INVALID_JSON', 'Request body must be a JSON object.')


def form_fail(form):
    fields = {name: errors[0] for name, errors in form.errors.items()}
    return fail(422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', fields)


def page_data(queryset, request, to_dict):
    page = Paginator(queryset, 20).get_page(request.GET.get('page'))
    next_page = page.next_page_number() if page.has_next() else None
    return [to_dict(item) for item in page], next_page


class ApiLoginRequiredMixin:
    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return fail(401, 'UNAUTHORIZED', 'Please log in to continue.')
        return super().dispatch(request, *args, **kwargs)


class ApiStaffRequiredMixin(ApiLoginRequiredMixin):
    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated and not request.user.is_staff:
            return fail(403, 'FORBIDDEN', 'You do not have permission to do this.')
        return super().dispatch(request, *args, **kwargs)
