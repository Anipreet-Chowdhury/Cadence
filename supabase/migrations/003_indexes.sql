create index if not exists idx_task_logs_user_day on public.task_logs (user_id, day);
create index if not exists idx_task_logs_user_status_day on public.task_logs (user_id, status, day);
