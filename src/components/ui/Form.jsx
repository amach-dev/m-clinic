import { useFormContext, Controller } from "react-hook-form";

import Input from "./Input";
import Select from "./Select";
import Textarea from "./Textarea";

import styles from "./Form.module.css";

/**
 * Form Wrapper
 * Prefer wrapping inside a <FormProvider {...methods}> from react-hook-form.
 * If a methods object is provided directly, it will be used as a fallback.
 */
function Form({
  children,
  onSubmit,
  methods: providedMethods,
  className = "",
  ...props
}) {
  const contextMethods = useFormContext();
  const methods = providedMethods || contextMethods;

  if (!methods?.handleSubmit) {
    return null;
  }

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      noValidate
      className={`${styles.grid} ${className}`}
      {...props}
    >
      {children}
    </form>
  );
}

/**
 * Maps RHF state to our custom <Input>
 */
function FormInput({ name, ...props }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Input {...field} {...props} error={error?.message} />
      )}
    />
  );
}

/**
 * Maps RHF state to our custom <Select>
 */
function FormSelect({ name, options, ...props }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Select
          {...field}
          options={options}
          {...props}
          error={error?.message}
        />
      )}
    />
  );
}

/**
 * Maps RHF state to our custom <Textarea>
 */
function FormTextarea({ name, ...props }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Textarea {...field} {...props} error={error?.message} />
      )}
    />
  );
}

/**
 * Layout utility to make a form item span across 2 columns
 */
function FormRow({ children, className = "" }) {
  return <div className={`${styles.fullWidth} ${className}`}>{children}</div>;
}

export { Form as default, FormInput, FormSelect, FormTextarea, FormRow };
