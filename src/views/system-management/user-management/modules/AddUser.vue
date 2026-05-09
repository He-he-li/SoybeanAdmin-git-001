<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { fetchAddUser } from '@/service/api/system-user-management/system-management-api';
import { useMessage, type FormInst, type FormRules } from 'naive-ui';

interface Props {
  visible: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (event: 'update:visible', value: boolean): void;
  (event: 'success'): void;
}>();

const message = useMessage();
const loading = ref(false);
const formRef = ref<FormInst | null>(null);

const form = reactive({
  username: '',
  password: '',
  email: '',
  phone: '',
  status: 0
});

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'input'] }
  ],
  phone: {
    pattern: /^1[3-9]\d{9}$/,
    message: '请输入正确的手机号',
    trigger: 'blur'
  }
};

watch(
  () => props.visible,
  newVal => {
    if (!newVal) {
      formRef.value?.restoreValidation();
      Object.assign(form, {
        username: '',
        password: '',
        email: '',
        phone: '',
        status: 0
      });
    }
  }
);

const handleSubmit = () => {
  formRef.value?.validate(async errors => {
    if (!errors) {
      loading.value = true;
      try {
        const res = await fetchAddUser(form);

        if (res.error === null) {
          message.success('新增成功');
          emit('update:visible', false);
          emit('success');
        } else {
          const errorMsg = res.response?.data?.msg || res.response?.data?.message || '新增失败';
          message.error(errorMsg);
        }
      } catch {
        message.error('提交失败，请检查网络');
      } finally {
        loading.value = false;
      }
    } else {
      message.error('请检查表单填写是否正确');
    }
  });
};

const handleClose = () => {
  emit('update:visible', false);
};
</script>

<template>
  <NModal :show="visible" preset="card" title="新增用户" style="width: 600px" @update:show="handleClose">
    <NForm ref="formRef" :model="form" :rules="rules" label-placement="left" label-width="80">
      <NFormItem label="用户名" path="username">
        <NInput v-model:value="form.username" placeholder="请输入用户名" />
      </NFormItem>

      <NFormItem label="密码" path="password">
        <NInput
          v-model:value="form.password"
          type="password"
          placeholder="请输入密码"
          show-password-on="click"
        />
      </NFormItem>

      <NFormItem label="邮箱" path="email">
        <NInput v-model:value="form.email" placeholder="请输入邮箱" />
      </NFormItem>

      <NFormItem label="手机号" path="phone">
        <NInput v-model:value="form.phone" placeholder="请输入手机号（选填）" />
      </NFormItem>

      <NFormItem label="状态" path="status">
        <NRadioGroup v-model:value="form.status">
          <NSpace>
            <NRadio :value="0">正常</NRadio>
            <NRadio :value="1">禁用</NRadio>
          </NSpace>
        </NRadioGroup>
      </NFormItem>
    </NForm>

    <template #footer>
      <NSpace justify="end">
        <NButton @click="handleClose">取消</NButton>
        <NButton type="primary" :loading="loading" @click="handleSubmit">确定</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
