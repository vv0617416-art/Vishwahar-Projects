
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardPlus,
  Plus,
  Trash2,
  ArrowLeft,
} from "lucide-react";

import { getAllCourses } from "../../api/courseApi";
import { createAssessment } from "../../api/assessmentApi";
import { useAuth } from "../../context/AuthContext";

const CreateAssessment = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    start_at: "",
    end_at: "",
    questions: [
      {
        question_text: "",
        options: ["", "", "", ""],
        correct_option: "",
      },
    ],
  });

  // Load instructor courses
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await getAllCourses();

        const courseList = Array.isArray(response)
          ? response
          : response.courses || [];

        setCourses(
          courseList.filter(
            (course) =>
              Number(course.instructor_id) === Number(user?.id)
          )
        );
      } catch (err) {
        setError("Unable to load your courses.");
      } finally {
        setLoadingCourses(false);
      }
    };

    if (user?.id) {
      loadCourses();
    } else {
      setLoadingCourses(false);
    }
  }, [user?.id]);

  // Handle question fields
  const handleQuestionChange = (index, field, value) => {
    setFormData((previous) => {
      const updatedQuestions = [...previous.questions];

      updatedQuestions[index] = {
        ...updatedQuestions[index],
        [field]: value,
      };

      return {
        ...previous,
        questions: updatedQuestions,
      };
    });
  };

  // Handle answer options
  const handleOptionChange = (
    questionIndex,
    optionIndex,
    value
  ) => {
    setFormData((previous) => {
      const updatedQuestions = [...previous.questions];

      const updatedOptions = [
        ...updatedQuestions[questionIndex].options,
      ];

      updatedOptions[optionIndex] = value;

      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        options: updatedOptions,
      };

      return {
        ...previous,
        questions: updatedQuestions,
      };
    });
  };

  // Add question
  const addQuestion = () => {
    setFormData((previous) => ({
      ...previous,
      questions: [
        ...previous.questions,
        {
          question_text: "",
          options: ["", "", "", ""],
          correct_option: "",
        },
      ],
    }));
  };

  // Remove question
  const removeQuestion = (index) => {
    if (formData.questions.length === 1) {
      setError("At least one question is required.");
      return;
    }

    setError("");

    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, questionIndex) => questionIndex !== index
      ),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.course_id) {
      setError("Please select a course.");
      return;
    }

    if (!formData.title.trim()) {
      setError("Please enter assessment title.");
      return;
    }

    if (!formData.start_at || !formData.end_at) {
      setError("Please select assessment start and end date.");
      return;
    }

    const startDate = new Date(formData.start_at);
    const endDate = new Date(formData.end_at);

    if (Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())) {
      setError("Please enter valid assessment dates.");
      return;
    }

    if (endDate <= startDate) {
      setError("End date and time must be after start date and time.");
      return;
    }

    for (
      let index = 0;
      index < formData.questions.length;
      index++
    ) {
      const question = formData.questions[index];

      if (!question.question_text.trim()) {
        setError(`Please enter Question ${index + 1}.`);
        return;
      }

      if (question.options.some((option) => !option.trim())) {
        setError(
          `Please complete all options in Question ${index + 1}.`
        );
        return;
      }

      const trimmedOptions = question.options.map(
        (option) => option.trim()
      );

      if (new Set(trimmedOptions).size !== trimmedOptions.length) {
        setError(
          `Duplicate options are not allowed in Question ${index + 1}.`
        );
        return;
      }

      if (!question.correct_option) {
        setError(
          `Please select the correct answer for Question ${index + 1}.`
        );
        return;
      }

      if (!trimmedOptions.includes(question.correct_option.trim())) {
        setError(
          `Correct answer must match one of the options in Question ${index + 1}.`
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        course_id: Number(formData.course_id),
        title: formData.title.trim(),
        start_at: startDate.toISOString(),
        end_at: endDate.toISOString(),
        questions: formData.questions.map((question) => ({
          question_text: question.question_text.trim(),
          options: question.options.map((option) => option.trim()),
          correct_option: question.correct_option.trim(),
        })),
      };

      console.log("Assessment Payload:", payload);

      await createAssessment(payload);

      alert("Assessment created successfully!");

      navigate("/instructor/dashboard");
    } catch (err) {
      console.error("Assessment creation error:", err.response?.data);

      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => {
              const location = item.loc?.join(" → ") || "Field";
              return `${location}: ${item.msg}`;
            })
            .join(" | ")
        );
      } else if (typeof detail === "string") {
        setError(detail);
      } else {
        setError("Unable to create assessment. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/instructor/dashboard")}
          className="rounded-lg border border-slate-300 bg-white p-3 text-secondary hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-3xl font-bold text-dark">
            Create Assessment
          </h1>

          <p className="mt-2 text-secondary">
            Create questions and answers for your course.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6"
      >
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 break-words">
            {error}
          </div>
        )}

        {/* Assessment Details */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <ClipboardPlus size={23} className="text-primary" />

            <h2 className="text-lg font-bold text-dark">
              Assessment Details
            </h2>
          </div>

          <div className="space-y-5">
            {/* Course */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-dark">
                Select Course
              </label>

              <select
                value={formData.course_id}
                onChange={(e) =>
                  setFormData((previous) => ({
                    ...previous,
                    course_id: e.target.value,
                  }))
                }
                required
                disabled={loadingCourses}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              >
                <option value="">
                  {loadingCourses
                    ? "Loading courses..."
                    : "Select your course"}
                </option>

                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              {!loadingCourses && courses.length === 0 && (
                <p className="mt-2 text-sm text-orange-600">
                  You need to create a course before creating an assessment.
                </p>
              )}
            </div>

            {/* Assessment Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-dark">
                Assessment Title
              </label>

              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData((previous) => ({
                    ...previous,
                    title: e.target.value,
                  }))
                }
                placeholder="Example: Python Fundamentals Test"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-dark">
                Start Date & Time
              </label>

              <input
                type="datetime-local"
                value={formData.start_at}
                onChange={(e) =>
                  setFormData((previous) => ({
                    ...previous,
                    start_at: e.target.value,
                  }))
                }
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-dark">
                End Date & Time
              </label>

              <input
                type="datetime-local"
                value={formData.end_at}
                onChange={(e) =>
                  setFormData((previous) => ({
                    ...previous,
                    end_at: e.target.value,
                  }))
                }
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Questions */}
        {formData.questions.map((question, questionIndex) => (
          <div
            key={questionIndex}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-bold text-dark">
                Question {questionIndex + 1}
              </h2>

              <button
                type="button"
                onClick={() => removeQuestion(questionIndex)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={17} />
                Remove
              </button>
            </div>

            {/* Question Text */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-dark">
                Question Text
              </label>

              <textarea
                rows={3}
                value={question.question_text}
                onChange={(e) =>
                  handleQuestionChange(
                    questionIndex,
                    "question_text",
                    e.target.value
                  )
                }
                placeholder="Enter your question..."
                required
                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            {/* Options */}
            <label className="mb-3 block text-sm font-semibold text-dark">
              Answer Options
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex}>
                  <label className="mb-2 block text-xs font-medium text-secondary">
                    Option {optionIndex + 1}
                  </label>

                  <input
                    type="text"
                    value={option}
                    onChange={(e) =>
                      handleOptionChange(
                        questionIndex,
                        optionIndex,
                        e.target.value
                      )
                    }
                    placeholder={`Enter option ${optionIndex + 1}`}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
                  />
                </div>
              ))}
            </div>

            {/* Correct Answer */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-dark">
                Correct Answer
              </label>

              <select
                value={question.correct_option}
                onChange={(e) =>
                  handleQuestionChange(
                    questionIndex,
                    "correct_option",
                    e.target.value
                  )
                }
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              >
                <option value="">Select correct answer</option>

                {question.options.map((option, optionIndex) => (
                  <option
                    key={optionIndex}
                    value={option}
                    disabled={!option.trim()}
                  >
                    {option.trim() || `Option ${optionIndex + 1}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        {/* Add Question */}
        <button
          type="button"
          onClick={addQuestion}
          className="flex items-center gap-2 rounded-lg border border-primary px-5 py-3 text-sm font-semibold text-primary hover:bg-indigo-50"
        >
          <Plus size={18} />
          Add Another Question
        </button>

        {/* Submit */}
        <div className="flex justify-end border-t border-slate-200 pt-5">
          <button
            type="submit"
            disabled={submitting || loadingCourses || courses.length === 0}
            className="rounded-lg bg-primary px-7 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting
              ? "Creating Assessment..."
              : "Create Assessment"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAssessment;
