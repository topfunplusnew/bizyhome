import rawSchema from './schema.json';

interface FieldOption {
  value: string;
  label: string;
}

interface SchemaField {
  id: string;
  type: 'input' | 'select' | 'textarea' | 'file' | 'array';
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: FieldOption[];
  optionsFrom?: string;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  errorMessage?: string;
  description?: string;
  accept?: string;
  itemSchema?: {
    fields: SchemaField[];
  };
}

interface JsonFormSchema {
  fields: SchemaField[];
}

// 将原始JSON转换为类型安全的schema
const schema: JsonFormSchema = {
  fields: rawSchema.fields.map(field => ({
    ...field,
    type: field.type as 'input' | 'select' | 'textarea' | 'file' | 'array',
    itemSchema:
      field.type === 'array' && field.itemSchema
        ? {
            fields: field.itemSchema.fields.map(subField => ({
              ...subField,
              type: subField.type as 'input' | 'select' | 'textarea' | 'file' | 'array',
            })),
          }
        : undefined,
  })),
};

export default schema;
