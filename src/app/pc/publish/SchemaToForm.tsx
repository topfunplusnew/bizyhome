'use client';

import React, { useImperativeHandle, useMemo, useCallback } from 'react';
import { Info } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarIcon, Plus, Minus, GripVertical } from 'lucide-react';
import { FormSchema, UISchema, FormValues, createFormSchema } from '@/types/form';

interface SchemaToFormProps {
  combinedFormSchema: {
    formSchema: FormSchema;
    uiSchema: UISchema;
  };
  subType?: string;
  initialValues?: FormValues;
  onSubmit?: (values: FormValues) => void;
}

export interface SchemaFormRef {
  getFormValues: () => FormValues;
  resetFormValues: () => void;
}

function SchemaToForm(props: SchemaToFormProps, ref: React.Ref<SchemaFormRef>) {
  const { initialValues, combinedFormSchema, onSubmit } = props;
  const { formSchema = {} as FormSchema, uiSchema = {} } = combinedFormSchema || {};

  const defaultValues = useMemo(() => {
    const values: FormValues = {};
    if (formSchema?.properties) {
      Object.keys(formSchema.properties).forEach(key => {
        const property = formSchema.properties[key];
        if (property.type === 'array') {
          values[key] = [];
        } else if (property.type === 'number') {
          values[key] = 0;
        } else if (property.type === 'string') {
          values[key] = '';
        } else if (property.type === 'boolean') {
          values[key] = false;
        } else {
          values[key] = null;
        }
      });
    }
    return { ...values, ...initialValues };
  }, [formSchema, initialValues]);

  const zodSchema = useMemo(() => createFormSchema(formSchema), [formSchema]);

  const form = useForm<FormValues>({
    defaultValues,
    resolver: zodResolver(zodSchema),
  });

  // 预先为所有可能的数组字段创建 useFieldArray（固定调用，避免条件调用）
  const versionsFieldArray = useFieldArray({
    control: form.control,
    name: 'versions',
  });

  const languagesFieldArray = useFieldArray({
    control: form.control,
    name: 'languages',
  });

  const tagsFieldArray = useFieldArray({
    control: form.control,
    name: 'tags',
  });

  const modelVersionsFieldArray = useFieldArray({
    control: form.control,
    name: 'modelVersions',
  });

  // 创建一个映射来获取对应的 fieldArray
  const getFieldArray = useCallback(
    (fieldName: string) => {
      switch (fieldName) {
        case 'versions':
          return versionsFieldArray;
        case 'languages':
          return languagesFieldArray;
        case 'tags':
          return tagsFieldArray;
        case 'modelVersions':
          return modelVersionsFieldArray;
        default:
          return null;
      }
    },
    [versionsFieldArray, languagesFieldArray, tagsFieldArray, modelVersionsFieldArray]
  );

  useImperativeHandle(
    ref,
    () => ({
      getFormValues: () => {
        return form.getValues();
      },
      resetFormValues: () => {
        form.reset(defaultValues);
      },
    }),
    [form, defaultValues]
  );

  const hasValidSchema =
    Object.keys(uiSchema).length > 0 && Object.keys(formSchema?.properties || {}).length > 0;

  const formItems = useMemo(() => {
    if (!hasValidSchema || !uiSchema) return null;

    return Object.keys(uiSchema).map((key, i) => {
      const ui = uiSchema[key];
      const uiComponent = ui['ui:widget'];
      const uiOptions = ui['ui:options'];
      const uiDesc = ui['ui:description'];
      const uiParams = formSchema?.properties?.[key];
      const uiDisabled = !!uiOptions?.readOnly || false;

      const TitleComponent = () => {
        return (
          <div className="w-full flex items-center justify-between h-[32px]">
            <div className="flex gap-1">
              <Label className="truncate text-slate-200">{uiParams?.title}</Label>
              {uiDesc && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="text-slate-400 text-xs relative top-[-4px] left-[-2px]" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{uiDesc}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        );
      };

      if (uiComponent === 'text') {
        return (
          <div key={`${key}-${i}-text`} className="space-y-2">
            <TitleComponent />
            <FormField
              control={form.control}
              name={key}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder={ui['ui:placeholder']}
                      disabled={uiDisabled}
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      }

      if (uiComponent === 'textarea') {
        return (
          <div key={`${key}-${i}-textarea`} className="space-y-2">
            <TitleComponent />
            <FormField
              control={form.control}
              name={key}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder={ui['ui:placeholder']}
                      disabled={uiDisabled}
                      rows={4}
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      }

      if (uiComponent === 'select') {
        return (
          <div key={`${key}-${i}-select`} className="space-y-2">
            <TitleComponent />
            <FormField
              control={form.control}
              name={key}
              render={({ field }) => (
                <FormItem>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value || ''}
                    disabled={uiDisabled}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={ui['ui:placeholder']} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {uiParams?.enum?.map((item: any) => (
                        <SelectItem key={item.value || item} value={item.value || item}>
                          {item.name || item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      }

      if (uiComponent === 'multiSelect') {
        return (
          <div key={`${key}-${i}-multiSelect`} className="space-y-2">
            <TitleComponent />
            <FormField
              control={form.control}
              name={key}
              render={({ field }) => (
                <FormItem>
                  <Select
                    onValueChange={value => {
                      const currentValues = field.value || [];
                      if (currentValues.includes(value)) {
                        field.onChange(currentValues.filter((v: string) => v !== value));
                      } else {
                        field.onChange([...currentValues, value]);
                      }
                    }}
                    disabled={uiDisabled}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={ui['ui:placeholder']} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {uiParams?.enum?.map((item: any) => (
                        <SelectItem key={item.value || item} value={item.value || item}>
                          {item.name || item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      }

      if (uiComponent === 'number') {
        return (
          <div key={`${key}-${i}-number`} className="space-y-2">
            <TitleComponent />
            <FormField
              control={form.control}
              name={key}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={ui['ui:placeholder']}
                      disabled={uiDisabled}
                      min={uiParams?.minimum}
                      max={uiParams?.maximum}
                      step={uiParams?.multipleOf}
                      {...field}
                      value={field.value || 0}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      }

      if (uiComponent === 'array') {
        // 获取对应的 fieldArray
        const fieldArray = getFieldArray(key);

        if (!fieldArray) {
          console.warn(`没有为数组字段 ${key} 创建 fieldArray`);
          return null;
        }

        const { fields, append, remove, move } = fieldArray;
        const arrayItems = ui.items || {};

        console.log('渲染数组组件 (useFieldArray):', {
          key,
          fields,
          arrayItems,
          uiComponent,
          ui,
        });

        return (
          <div key={`${key}-${i}-array`} className="space-y-4">
            <TitleComponent />
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="flex-1 space-y-4">
                    {Object.keys(arrayItems).map(itemKey => {
                      const itemUi = arrayItems[itemKey];
                      const itemComponent = itemUi['ui:widget'];

                      if (itemComponent === 'text') {
                        return (
                          <FormField
                            key={itemKey}
                            control={form.control}
                            name={`${key}.${index}.${itemKey}`}
                            render={({ field }) => (
                              <FormItem>
                                <Label>{itemUi.title}</Label>
                                <FormControl>
                                  <Input
                                    placeholder={itemUi['ui:placeholder']}
                                    {...field}
                                    value={field.value || ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        );
                      }

                      if (itemComponent === 'textarea') {
                        return (
                          <FormField
                            key={itemKey}
                            control={form.control}
                            name={`${key}.${index}.${itemKey}`}
                            render={({ field }) => (
                              <FormItem>
                                <Label>{itemUi.title}</Label>
                                <FormControl>
                                  <Textarea
                                    placeholder={itemUi['ui:placeholder']}
                                    rows={4}
                                    {...field}
                                    value={field.value || ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        );
                      }

                      if (itemComponent === 'date') {
                        return (
                          <FormField
                            key={itemKey}
                            control={form.control}
                            name={`${key}.${index}.${itemKey}`}
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <Label>{itemUi.title}</Label>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={'outline'}
                                        className={cn(
                                          'w-full pl-3 text-left font-normal',
                                          !field.value && 'text-muted-foreground'
                                        )}
                                      >
                                        {field.value ? (
                                          format(field.value, 'PPP')
                                        ) : (
                                          <span>{itemUi['ui:placeholder']}</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                      mode="single"
                                      selected={field.value}
                                      onSelect={field.onChange}
                                      disabled={date =>
                                        date > new Date() || date < new Date('1900-01-01')
                                      }
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        );
                      }

                      if (itemComponent === 'checkbox') {
                        return (
                          <FormField
                            key={itemKey}
                            control={form.control}
                            name={`${key}.${index}.${itemKey}`}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <Label>{itemUi.title}</Label>
                                  {itemUi['ui:description'] && (
                                    <p className="text-sm text-muted-foreground">
                                      {itemUi['ui:description']}
                                    </p>
                                  )}
                                </div>
                              </FormItem>
                            )}
                          />
                        );
                      }

                      return null;
                    })}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        console.log('删除版本:', index);
                        remove(index);
                      }}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          console.log('移动版本:', index, '->', index - 1);
                          move(index, index - 1);
                        }}
                      >
                        <GripVertical className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  console.log('添加版本按钮被点击 (useFieldArray)');

                  const newItem: Record<string, any> = {};

                  // 根据 UI Schema 初始化新项的字段
                  Object.keys(arrayItems).forEach(itemKey => {
                    const itemUi = arrayItems[itemKey];
                    console.log(`处理字段 ${itemKey}:`, itemUi);
                    if (itemUi['ui:widget'] === 'text' || itemUi['ui:widget'] === 'textarea') {
                      newItem[itemKey] = '';
                    } else if (itemUi['ui:widget'] === 'date') {
                      newItem[itemKey] = null;
                    } else if (itemUi['ui:widget'] === 'checkbox') {
                      newItem[itemKey] = false;
                    }
                  });

                  console.log('新项目 (useFieldArray):', newItem);
                  append(newItem);
                  console.log('添加后的字段数量:', fields.length + 1);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                添加版本
              </Button>
            </div>
          </div>
        );
      }

      return null;
    });
  }, [formSchema, uiSchema, hasValidSchema, form, getFieldArray]);

  const handleSubmit = (values: FormValues) => {
    if (onSubmit) {
      onSubmit(values);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {formItems}
        <Button type="submit" className="w-full">
          提交
        </Button>
      </form>
    </Form>
  );
}

SchemaToForm.displayName = 'SchemaToForm';

export const CreateModelForm = React.forwardRef(SchemaToForm);
