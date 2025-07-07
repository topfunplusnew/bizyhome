'use client';

import React, { useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import { CreateModelForm } from './SchemaToForm';
import { DEFAULT_SCHEMA, DEFAULT_UI_SCHEMA } from '@/lib/constants/schema';
import { FormSchema, UISchema } from '@/types/Schema';

interface SchemaFormProps {
  formSchema?: FormSchema;
  uiSchema?: UISchema;
  subType?: string;
  onSubmit?: (values: any) => void;
}

export interface SchemaFormRef {
  getFormValues: () => Record<string, unknown>;
  resetFormValues: () => void;
}

const SchemaForm = forwardRef<SchemaFormRef, SchemaFormProps>(
  (
    {
      formSchema = DEFAULT_SCHEMA as unknown as FormSchema,
      uiSchema = DEFAULT_UI_SCHEMA as UISchema,
      subType = 'chat',
      onSubmit,
    },
    ref
  ) => {
    const formRef = useRef<SchemaFormRef>(null);

    const initialValues = useMemo(() => {
      if (!formSchema?.properties) return {};

      return Object.keys(formSchema.properties).reduce<Record<string, unknown>>((values, key) => {
        const property = formSchema.properties[key];
        if (property && 'default' in property) {
          values[key] = property.default?.value || property.default;
        }
        return values;
      }, {});
    }, [formSchema]);

    useImperativeHandle(
      ref,
      () => ({
        getFormValues: () => {
          return formRef.current?.getFormValues() || {};
        },
        resetFormValues: () => {
          formRef.current?.resetFormValues();
        },
      }),
      []
    );

    return (
      <div className="w-full px-1 model-form-container">
        <CreateModelForm
          ref={formRef}
          combinedFormSchema={{ formSchema, uiSchema }}
          subType={subType}
          initialValues={initialValues}
          onSubmit={onSubmit}
        />
      </div>
    );
  }
);

SchemaForm.displayName = 'SchemaForm';

export default SchemaForm;
