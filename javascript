export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const {
      survey,
      language,
      answers,
      restaurantName,
      comments
    } = req.body || {};

    // --------------------------
    // Validate submission
    // --------------------------

    const allowedSurveys = [
      "self-service",
      "table-service"
    ];

    const allowedLanguages = [
      "en",
      "es"
    ];

    if (!allowedSurveys.includes(survey)) {
      return res.status(400).json({
        error: "Invalid survey"
      });
    }

    if (!allowedLanguages.includes(language)) {
      return res.status(400).json({
        error: "Invalid language"
      });
    }

    if (
      !answers ||
      typeof answers !== "object" ||
      Array.isArray(answers)
    ) {
      return res.status(400).json({
        error: "Invalid answers"
      });
    }

    // Basic input-length protection
    const cleanedRestaurantName =
      typeof restaurantName === "string"
        ? restaurantName.trim().slice(0, 150)
        : null;

    const cleanedComments =
      typeof comments === "string"
        ? comments.trim().slice(0, 2000)
        : null;

    // --------------------------
    // Server-only credentials
    // --------------------------

    const supabaseUrl =
      process.env.SUPABASE_URL;

    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        "Missing Supabase environment variables"
      );

      return res.status(500).json({
        error: "Server configuration error"
      });
    }

    // --------------------------
    // Insert into Supabase
    // --------------------------

    const response = await fetch(
      `${supabaseUrl}/rest/v1/survey_responses`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "apikey": serviceRoleKey,

          "Authorization":
            `Bearer ${serviceRoleKey}`,

          "Prefer":
            "return=minimal"
        },

        body: JSON.stringify({
          survey_type: survey,
          language: language,
          answers: answers,
          restaurant_name:
            cleanedRestaurantName || null,
          comments:
            cleanedComments || null
        })
      }
    );

    if (!response.ok) {
      const errorText =
        await response.text();

      console.error(
        "Supabase error:",
        errorText
      );

      return res.status(500).json({
        error: "Unable to save survey"
      });
    }

    return res.status(201).json({
      success: true
    });

  } catch (error) {
    console.error(
      "Survey API error:",
      error
    );

    return res.status(500).json({
      error: "Unable to save survey"
    });
  }
} function saveResponse(surveyName, response) {
   ...
} async function saveResponse(
  surveyName,
  response
) {

  const answers = { ...response };

  delete answers.language;
  delete answers.submittedAt;

  const restaurantName =
    surveyName === "table-service"
      ? answers.s2_restaurant || null
      : null;

  const comments =
    surveyName === "self-service"
      ? answers.s1_comments || null
      : answers.s2_comments || null;

  delete answers.s2_restaurant;
  delete answers.s1_comments;
  delete answers.s2_comments;

  const request = await fetch(
    "/api/survey",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({
        survey: surveyName,
        language: currentLanguage,
        answers: answers,
        restaurantName:
          restaurantName,
        comments:
          comments
      })
    }
  );

  const result =
    await request.json();

  if (!request.ok) {
    throw new Error(
      result.error ||
      "Survey submission failed"
    );
  }

  return result;
} function setupSurvey(
  formId,
  surveyName
) {

  const form =
    document.getElementById(formId);

  const message =
    form.querySelector(".form-message");

  const submitButton =
    form.querySelector(".submit-btn");

  form.addEventListener(
    "submit",
    async function(event) {

      event.preventDefault();

      if (!form.checkValidity()) {

        form.reportValidity();

        message.className =
          "form-message error";

        message.textContent =
          currentLanguage === "es"
            ? "Por favor responde las preguntas requeridas."
            : "Please answer the required questions.";

        return;
      }


      const response =
        formToObject(form);


      // Prevent repeated clicks
      submitButton.disabled = true;

      const originalText =
        submitButton.innerHTML;

      submitButton.innerHTML =
        currentLanguage === "es"
          ? "Enviando..."
          : "Submitting...";


      try {

        await saveResponse(
          surveyName,
          response
        );


        message.className =
          "form-message success";

        message.textContent =
          currentLanguage === "es"
            ? "¡Gracias! Tu opinión ha sido registrada."
            : "Thank you! Your opinion has been recorded.";


        // Optional:
        // reset the survey after submission

        // form.reset();

      }

      catch (error) {

        console.error(error);

        message.className =
          "form-message error";

        message.textContent =
          currentLanguage === "es"
            ? "No pudimos guardar tu respuesta. Inténtalo nuevamente."
            : "We couldn't save your response. Please try again.";

      }

      finally {

        submitButton.disabled = false;

        submitButton.innerHTML =
          originalText;

      }

    }
  );
}
