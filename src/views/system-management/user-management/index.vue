<template>
  <NSpace vertical :size="16">
    <NCard :bordered="false" class="card-wrapper">
      <div class="flex-y-center justify-between mb-16px">
        <NForm :model="searchParams" inline label-placement="left">
          <NFormItem label="用户名">
            <NInput
              v-model:value="searchParams.username"
              placeholder="请输入用户名"
              clearable
              class="w-200px"
            />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput
              v-model:value="searchParams.email"
              placeholder="请输入邮箱"
              clearable
              class="w-200px"
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchParams.status"
              placeholder="请选择状态"
              clearable
              class="w-150px"
              :options="[
                { label: '正常', value: 0 },
                { label: '禁用', value: 1 }
              ]"
            />
          </NFormItem>
          <NFormItem>
            <NSpace>
              <NButton type="primary" @click="getDataByPage(1)">
                <template #icon>
                  <icon-ic-round-search class="text-icon" />
                </template>
                搜索
              </NButton>
              <NButton @click="handleReset">
                <template #icon>
                  <icon-ic-round-refresh class="text-icon" />
                </template>
                重置
              </NButton>
            </NSpace>
          </NFormItem>
        </NForm>
        <NButton type="primary" @click="handleAdd">
          <template #icon>
            <icon-ic-round-plus class="text-icon" />
          </template>
          新增用户
        </NButton>
      </div>
    </NCard>

    <NCard :bordered="false" class="card-wrapper">
      <NDataTable
        :columns="columns"
        :data="data"
        :loading="loading"
        :pagination="mobilePagination"
        :row-key="(row) => row.id"
        flex-height
        class="sm:h-[calc(100vh_-_240px)]"
      />
    </NCard>

    <EditUser
      v-model:visible="showEditModal"
      :username="editUsername"
      @success="handleEditSuccess"
    />

    <AddUser
      v-model:visible="showAddModal"
      @success="handleAddSuccess"
    />

    <!-- 删除确认对话框 -->
    <NModal v-model:show="showDeleteModal" preset="dialog" title="确认删除" style="width: 400px">
      <div class="py-4">确定要删除用户 "{{ deleteUsername }}" 吗？此操作不可恢复！</div>
      <template #action>
        <NSpace justify="end">
          <NButton @click="showDeleteModal = false">取消</NButton>
          <NButton type="error" :loading="deleteLoading" @click="confirmDelete">确定</NButton>
        </NSpace>
      </template>
    </NModal>
  </NSpace>
</template>

<script setup lang="ts">
import { h, ref, onMounted } from 'vue';
import { NTag, NButton, NSpace, useMessage } from 'naive-ui';
import { useNaivePaginatedTable } from '@/hooks/common/table';
import { fetchGetUserList, fetchDeleteUserById } from '@/service/api/system-user-management/system-management-api';
import type { UserItem } from '@/service/api/system-user-management/system-management-modules';
import EditUser from './modules/EditUser.vue';
import AddUser from './modules/AddUser.vue';

const message = useMessage();
const searchParams = ref({
  username: '',
  email: '',
  status: undefined as 0 | 1 | undefined
});

const showEditModal = ref(false);
const editUsername = ref('');

const showAddModal = ref(false);

const showDeleteModal = ref(false);
const deleteUsername = ref('');
const deleteLoading = ref(false);

const {
  columns,
  data,
  getDataByPage,
  loading,
  mobilePagination,
  pagination
} = useNaivePaginatedTable({
  api: async () => {
    const params = {
      current: pagination.page || 1,
      size: pagination.pageSize || 10,
      ...(searchParams.value.username && { username: searchParams.value.username }),
      ...(searchParams.value.email && { email: searchParams.value.email }),
      ...(searchParams.value.status !== undefined && { status: searchParams.value.status })
    };

    const { data: responseData } = await fetchGetUserList(params);
    return responseData;
  },
  immediate: true,
  transform: response => {
    if (!response) {
      return {
        data: [],
        pageNum: 1,
        pageSize: 10,
        total: 0
      };
    }

    return {
      data: response.records || [],
      pageNum: response.current,
      pageSize: response.size,
      total: response.total
    };
  },
  columns: () => [
    {
      key: 'username',
      title: '用户名',
      width: 120,
      render: (row: UserItem) => {
        return h('div', [
          h('div', { class: 'font-bold' }, row.username),
          h('div', { class: 'text-gray-400 text-12px mt-4px' }, `ID: ${row.id}`)
        ]);
      }
    },
    {
      key: 'email',
      title: '邮箱',
      width: 200
    },
    {
      key: 'phone',
      title: '手机号',
      width: 150,
      render: (row: UserItem) => row.phone || '无'
    },
    {
      key: 'roleNames',
      title: '角色',
      width: 150,
      render: (row: UserItem) => {
        return h('div', { class: 'flex gap-4px flex-wrap' },
          (row.roleNames || []).map((name: string) =>
            h(NTag, { type: 'success', size: 'small' }, { default: () => name })
          )
        );
      }
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (row: UserItem) => {
        return h(
          NTag,
          { type: row.status === 0 ? 'success' : 'error' },
          { default: () => (row.status === 0 ? '正常' : '禁用') }
        );
      }
    },
    {
      key: 'createTime',
      title: '创建时间',
      width: 180
    },
    {
      key: 'actions',
      title: '操作',
      width: 150,
      fixed: 'right',
      render: (row: UserItem) => {
        return h(NSpace, { size: 'small' }, {
          default: () => [
            h(
              NButton,
              {
                type: 'primary',
                size: 'small',
                text: true,
                onClick: () => handleEdit(row)
              },
              { default: () => '编辑' }
            ),
            h(
              NButton,
              {
                type: 'error',
                size: 'small',
                text: true,
                onClick: () => handleDelete(row)
              },
              { default: () => '删除' }
            )
          ]
        });
      }
    }
  ]
});

onMounted(() => {
  getDataByPage(1);
});

function handleReset() {
  searchParams.value = {
    username: '',
    email: '',
    status: undefined
  };
  getDataByPage(1);
}

function handleAdd() {
  showAddModal.value = true;
}

function handleEdit(row: UserItem) {
  editUsername.value = row.username;
  showEditModal.value = true;
}

function handleDelete(row: UserItem) {
  deleteUsername.value = row.username;
  showDeleteModal.value = true;
}

async function confirmDelete() {
  deleteLoading.value = true;

  try {
    const res = await fetchDeleteUserById(deleteUsername.value);

    if (res.error === null) {
      message.success('删除成功');
      showDeleteModal.value = false;
      getDataByPage(pagination.page);
    } else {
      const errorMsg = res.response?.data?.msg || '删除失败';
      message.error(errorMsg);
    }
  } catch (error) {
    console.error('删除用户时发生错误:', error);
    message.error('网络请求错误，请稍后重试');
  } finally {
    deleteLoading.value = false;
  }
}

function handleEditSuccess() {
  getDataByPage(pagination.page);
}

function handleAddSuccess() {
  getDataByPage(1);
}
</script>

<style scoped></style>
