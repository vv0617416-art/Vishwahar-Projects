
import { useEffect, useState } from "react";

import {
  ClipboardList,
  RefreshCw,
  PlayCircle,
  Send,
  X,
  CheckCircle,
  Award,
} from "lucide-react";

import {
  getAssessmentsByCourse,
  submitAssessment,
} from "../../api/assessmentApi";

import { getMyEnrollments } from "../../api/enrollmentApi";


const Assessments = () => {

  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");


  // --------------------------------------------------
  // LOAD STUDENT ASSESSMENTS
  // --------------------------------------------------

  const loadAssessments = async () => {

    setLoading(true);
    setError("");

    try {

      const enrollmentResponse = await getMyEnrollments();

      const enrollmentList = Array.isArray(enrollmentResponse)
        ? enrollmentResponse
        : enrollmentResponse.enrollments || [];

      const courseIds = [
        ...new Set(
          enrollmentList.map((item) => Number(item.course_id))
        ),
      ];

      const assessmentResults = await Promise.allSettled(
        courseIds.map((courseId) =>
          getAssessmentsByCourse(courseId)
        )
      );

      const allAssessments = [];

      assessmentResults.forEach((item) => {

        if (item.status === "fulfilled") {

          const response = item.value;

          const list = Array.isArray(response)
            ? response
            : response.assessments || [];

          allAssessments.push(...list);
        }

      });

      const uniqueAssessments = [
        ...new Map(
          allAssessments.map((item) => [item.id, item])
        ).values(),
      ];

      setAssessments(uniqueAssessments);

      if (
        courseIds.length > 0 &&
        assessmentResults.every(
          (item) => item.status === "rejected"
        )
      ) {
        setError("Unable to load assessments for your courses.");
      }

    } catch (err) {

      setError(
        err.response?.data?.detail ||
        "Unable to load your assessments."
      );

    } finally {

      setLoading(false);
    }
  };


  useEffect(() => {
    loadAssessments();
  }, []);


  // --------------------------------------------------
  // START ASSESSMENT
  // --------------------------------------------------

  const handleStartAssessment = (assessment) => {

    setSelectedAssessment(assessment);
    setAnswers({});
    setResult(null);
    setError("");

  };


  // --------------------------------------------------
  // SELECT ANSWER
  // --------------------------------------------------

  const handleAnswerChange = (questionId, answer) => {

    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));

  };


  // --------------------------------------------------
  // SUBMIT ASSESSMENT
  // --------------------------------------------------

  const handleSubmit = async (e) => {

    e.preventDefault();

    const questions = selectedAssessment.questions || [];

    if (questions.length === 0) {

      setError("No questions available in this assessment.");
      return;
    }

    if (Object.keys(answers).length !== questions.length) {

      setError("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {

      // Convert answers object into backend schema format
      const formattedAnswers = {
        answers: Object.entries(answers).map(
          ([questionId, selectedOption]) => ({
            question_id: Number(questionId),
            selected_option: selectedOption,
          })
        ),
      };

      const response = await submitAssessment(
        selectedAssessment.id,
        formattedAnswers
      );

      setResult(response);

    } catch (err) {

      console.error("Assessment submission error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to submit assessment. Please try again."
      );

    } finally {

      setSubmitting(false);
    }

  };


  // --------------------------------------------------
  // CLOSE ASSESSMENT
  // --------------------------------------------------

  const closeAssessment = () => {

    setSelectedAssessment(null);
    setAnswers({});
    setResult(null);
    setError("");

  };


  // --------------------------------------------------
  // RESULT PERCENTAGE
  // --------------------------------------------------

  const percentage = result
    ? Math.round(
        (result.score / Math.max(result.total_questions, 1)) * 100
      )
    : 0;


  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (

    <div>

      {/* HEADER */}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-dark">
            My Assessments
          </h1>

          <p className="mt-2 text-secondary">
            View and complete assessments for your enrolled courses.
          </p>

        </div>

        <button
          onClick={loadAssessments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>


      {/* ERROR */}

      {error && (

        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">

          {Array.isArray(error)
            ? error.map((item, index) => (
                <p key={index}>{item.msg || String(item)}</p>
              ))
            : typeof error === "string"
              ? error
              : "Something went wrong."}

        </div>

      )}


      {/* ASSESSMENT LIST */}

      {!selectedAssessment && (

        <>

          <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <ClipboardList size={25} />
            </div>

            <div>

              <p className="text-sm text-secondary">
                Available Assessments
              </p>

              <h2 className="text-2xl font-bold text-dark">
                {assessments.length}
              </h2>

            </div>

          </div>


          {loading ? (

            <p className="py-10 text-center text-secondary">
              Loading assessments...
            </p>

          ) : assessments.length === 0 ? (

            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">

              <ClipboardList
                size={40}
                className="mx-auto mb-3 text-slate-400"
              />

              <h2 className="font-semibold text-dark">
                No Assessments Available
              </h2>

              <p className="mt-2 text-sm text-secondary">
                Assessments will appear here when your instructors create them.
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

              {assessments.map((assessment) => (

                <div
                  key={assessment.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >

                  <div className="mb-4 flex items-center justify-between">

                    <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
                      <ClipboardList size={24} />
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Available
                    </span>

                  </div>

                  <h2 className="text-xl font-bold text-dark">
                    {assessment.title || `Assessment #${assessment.id}`}
                  </h2>

                  <p className="mt-2 text-sm text-secondary">
                    Assessment ID: {assessment.id}
                  </p>

                  <p className="mt-2 text-sm text-secondary">
                    Course ID: {assessment.course_id}
                  </p>

                  <p className="mt-2 text-sm text-secondary">
                    Questions: {assessment.questions?.length ?? 0}
                  </p>

                  <button
                    onClick={() => handleStartAssessment(assessment)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  >

                    <PlayCircle size={18} />

                    Start Assessment

                  </button>

                </div>

              ))}

            </div>

          )}

        </>

      )}


      {/* ASSESSMENT EXAM */}

      {selectedAssessment && (

        <div className="max-w-4xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-100 pb-5">

            <div>

              <h2 className="text-2xl font-bold text-dark">
                {selectedAssessment.title}
              </h2>

              <p className="mt-2 text-sm text-secondary">
                Answer all questions and submit your assessment.
              </p>

            </div>

            <button
              onClick={closeAssessment}
              className="rounded-lg p-2 text-secondary hover:bg-slate-100"
            >

              <X size={20} />

            </button>

          </div>


          {/* RESULT */}

          {result ? (

            <div className="rounded-xl bg-green-50 p-8 text-center">

              <CheckCircle
                size={55}
                className="mx-auto mb-4 text-green-600"
              />

              <h2 className="text-2xl font-bold text-green-700">
                Assessment Submitted!
              </h2>

              <div className="my-6">

                <Award
                  size={40}
                  className="mx-auto mb-3 text-purple-600"
                />

                <p className="text-4xl font-bold text-dark">
                  {result.score} / {result.total_questions}
                </p>

                <p className="mt-2 text-lg font-semibold text-green-700">
                  {percentage}% Score
                </p>

              </div>

              <p className="text-sm text-secondary">
                Submission ID: {result.id}
              </p>

              <button
                onClick={closeAssessment}
                className="mt-6 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Back to Assessments
              </button>

            </div>

          ) : (

            <form
              onSubmit={handleSubmit}
              className="space-y-7"
            >

              {(selectedAssessment.questions || []).map(
                (question, index) => (

                  <div
                    key={question.id}
                    className="rounded-lg border border-slate-200 p-5"
                  >

                    <h3 className="mb-4 font-semibold text-dark">
                      Question {index + 1}: {question.question_text}
                    </h3>

                    <div className="space-y-3">

                      {(question.options || []).map(
                        (option, optionIndex) => (

                          <label
                            key={optionIndex}
                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                          >

                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={
                                answers[question.id] === option
                              }
                              onChange={() =>
                                handleAnswerChange(
                                  question.id,
                                  option
                                )
                              }
                              className="h-4 w-4 accent-indigo-600"
                            />

                            <span className="text-sm text-dark">
                              {option}
                            </span>

                          </label>

                        )
                      )}

                    </div>

                  </div>

                )
              )}


              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >

                <Send size={18} />

                {submitting
                  ? "Submitting..."
                  : "Submit Assessment"}

              </button>

            </form>

          )}

        </div>

      )}

    </div>

  );

};


export default Assessments;
