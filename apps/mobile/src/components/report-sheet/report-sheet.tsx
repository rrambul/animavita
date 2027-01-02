import {
  CreateReportRequest,
  REPORT_COMMENT_MAX_LENGTH,
  REPORT_REASONS,
  ReportReasonType,
} from '@animavita/types';
import { reportValidationSchema } from '@animavita/validation-schemas';
import { joiResolver } from '@hookform/resolvers/joi';
import {
  Actionsheet,
  Button,
  FormControl,
  KeyboardAvoidingView,
  Radio,
  Text,
  VStack,
} from 'native-base';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform } from 'react-native';

import { RHFInput } from '@/components/react-hook-form/native-base';
import useLocale from '@/hooks/use-locale';
import { useReport } from '@/hooks/use-report/use-report';

type ReportForm = {
  reason: ReportReasonType;
  comment: string;
};

type ReportTarget = CreateReportRequest['target'] & { name: string };

type ReportSheetProps = {
  target: ReportTarget | null;
  onClose: () => void;
  onReported?: (targetId: string) => void;
};

export const ReportSheet = ({ target, onClose, onReported }: ReportSheetProps) => {
  const { report, isReporting } = useReport({
    onDone: (targetId) => {
      onReported?.(targetId);
      onClose();
    },
  });

  return (
    <Actionsheet isOpen={!!target} onClose={onClose}>
      <Actionsheet.Content>
        {target && (
          <ReportFormContent
            name={target.name}
            isReporting={isReporting}
            onSubmit={(values) =>
              report({ target: { type: target.type, id: target.id }, ...values })
            }
          />
        )}
      </Actionsheet.Content>
    </Actionsheet>
  );
};

type ReportFormContentProps = {
  name: string;
  isReporting: boolean;
  onSubmit: (values: ReportForm) => void;
};

const ReportFormContent = ({ name, isReporting, onSubmit }: ReportFormContentProps) => {
  const { t } = useLocale();
  const form = useForm<ReportForm>({
    resolver: joiResolver(reportValidationSchema),
    mode: 'onChange',
    defaultValues: { comment: '' },
  });

  return (
    <KeyboardAvoidingView
      width="100%"
      paddingX={4}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text fontSize="lg" fontWeight="bold" marginBottom={4}>
        {t('REPORT.TITLE', { name })}
      </Text>

      <VStack space={4}>
        <FormControl>
          <FormControl.Label>{t('REPORT.REASON_LABEL')}</FormControl.Label>
          <Controller
            control={form.control}
            name="reason"
            render={({ field }) => (
              <Radio.Group
                name="reason"
                accessibilityLabel={t('REPORT.REASON_LABEL')}
                value={field.value}
                onChange={field.onChange}
              >
                <VStack space={2}>
                  {REPORT_REASONS.map((reason) => (
                    <Radio key={reason} value={reason}>
                      {t(`REPORT.REASONS.${reason.toUpperCase()}`)}
                    </Radio>
                  ))}
                </VStack>
              </Radio.Group>
            )}
          />
        </FormControl>

        <RHFInput
          control={form.control}
          name="comment"
          label={t('REPORT.COMMENT_LABEL')}
          input={{
            accessibilityLabel: t('REPORT.COMMENT_LABEL'),
            placeholder: t('REPORT.COMMENT_PLACEHOLDER'),
            maxLength: REPORT_COMMENT_MAX_LENGTH,
            multiline: true,
            numberOfLines: 3,
          }}
        />

        <Button
          colorScheme="danger"
          size="lg"
          onPress={() => form.handleSubmit(onSubmit)()}
          isLoading={isReporting}
          isDisabled={!form.formState.isValid}
        >
          {t('REPORT.SEND')}
        </Button>
      </VStack>
    </KeyboardAvoidingView>
  );
};
