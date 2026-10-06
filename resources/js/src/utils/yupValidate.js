import * as Yup from "yup";

export const YupValidate = async (rules, data) => {
  const schema = Yup.object().shape(rules);

  try {
    const value = await schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });

    return {
      is_valid: true,
      errors: {},
      value,
    };
  } catch (err) {
    const validationErrors = {};

    if (err.inner && err.inner.length > 0) {
      err.inner.forEach((error) => {
        if (error.path) {
          validationErrors[error.path] = error.message;
        }
      });
    } else if (err.path) {
      validationErrors[err.path] = err.message;
    }

    return {
      is_valid: false,
      errors: validationErrors,
      value: null,
    };
  }
};