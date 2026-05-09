<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { fetchGetUserById, fetchUpdateUserById } from '@/service/api/system-user-management/system-management-api';
import type { UserVO } from '@/service/api/system-user-management/system-management-modules';
import { useMessage, type FormInst, type FormRules } from 'naive-ui';

interface Props {
  visible: boolean;
  username?: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (event: 'update:visible', value: boolean): void;
  (event: 'success'): void;
}>();

const message = useMessage();
const loading = ref(false);
const formRef = ref<FormInst | null>(null);

interface UserFormModel extends UserVO {
  password?: string;
}

const form = reactive<UserFormModel>({
  id: 0,
  username: '',
  email: '',
  phone: '',
  status: 1,
  password: '',
  createTime: null,
  updateTime: null
});

const rules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'input'] }
  ],
  phone: { required: true, message: '请输入手机号', trigger: 'blur' }
};

const fetchData = async () => {
  if (!props.username) return;

  try {
    const res = await fetchGetUserById(props.username);
    if (res.error === null && res.data) {
      Object.assign(form, res.data);
    } else {
      message.error('获取数据失败');
    }
  } catch {
    message.error('网络请求错误');
  }
};

watch(
  () => props.visible,
  newVal => {
    if (newVal && props.username) {
      fetchData();
    } else if (!newVal) {
      formRef.value?.restoreValidation();
      Object.assign(form, {
        id: 0,
        username: '',
        email: '',
        phone: '',
        status: 1,
        password: '',
        createTime: null,
        updateTime: null
      });
    }
  }
);

const handleSubmit = () => {
  formRef.value?.validate(async errors => {
    if (!errors) {
      loading.value = true;
      try {
        const res = await fetchUpdateUserById(form.username, form);

        if (res.error === null) {
          message.success('修改成功');
          emit('update:visible', false);
          emit('success');
        } else {
          message.error('修改失败');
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
  <NModal :show="visible" preset="card" title="修改用户信息" style="width: 600px" @update:show="handleClose">
    <NForm ref="formRef" :model="form" :rules="rules" label-placement="left" label-width="80">
      <NFormItem label="用户名">
        <NInput v-model:value="form.username" disabled />
      </NFormItem>

      <NFormItem label="密码" path="password">
        <NInput
          v-model:value="form.password"
          type="password"
          placeholder="不修改请留空"
          show-password-on="click"
        />
      </NFormItem>

      <NFormItem label="邮箱" path="email">
        <NInput v-model:value="form.email" placeholder="请输入邮箱" />
      </NFormItem>

      <NFormItem label="手机号" path="phone">
        <NInput v-model:value="form.phone" placeholder="请输入手机号" />
      </NFormItem>

      <NFormItem label="状态" path="status">
        <NRadioGroup v-model:value="form.status">
          <NSpace>
            <NRadio :value="1">启用</NRadio>
            <NRadio :value="0">禁用</NRadio>
          </NSpace>
        </NRadioGroup>
      </NFormItem>
    </NForm>

    <template #footer>
      <NSpace justify="end">
        <NButton @click="handleClose">取消</NButton>
        <NButton type="primary" :loading="loading" @click="handleSubmit">保存</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped></style>
