import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.models.activity import ActivityBatch

SAMPLE = Path(__file__).parents[2] / "docs" / "samples" / "activity.json"


@pytest.fixture
def sample() -> dict:
    return json.loads(SAMPLE.read_text(encoding="utf-8"))


def test_shared_sample_is_accepted(sample):
    batch = ActivityBatch.model_validate(sample)

    assert batch.spans[0].app == "excel.exe"
    assert batch.events[0].reason == "lunch"


@pytest.mark.parametrize(
    "change",
    [
        {"window_title": "Salary.xlsx"},
        {"app": "C:\\Users\\someone\\excel.exe"},
        {"state": "idle"},
        {"ended_at": "2027-01-18T03:00:00Z"},
    ],
    ids=["extra field", "full path", "app while idle", "ends before it starts"],
)
def test_bad_activity_is_refused(sample, change):
    sample["spans"][0].update(change)

    with pytest.raises(ValidationError):
        ActivityBatch.model_validate(sample)


def test_a_break_needs_a_reason(sample):
    del sample["events"][0]["reason"]

    with pytest.raises(ValidationError):
        ActivityBatch.model_validate(sample)
