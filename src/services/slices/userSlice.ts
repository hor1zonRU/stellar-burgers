import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  getUserApi,
  loginUserApi,
  logoutApi,
  registerUserApi,
  updateUserApi,
  type TLoginData,
  type TRegisterData,
} from '@utils/burger-api';
import { deleteCookie, setCookie } from '@utils/cookie';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TUser } from '@utils/types';

type TUserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isLoading: boolean;
  authRequestId: string | null;
  error: SerializedError | null;
};

type TThunkConfig = {
  state: { user: TUserState };
};

export const checkUserAuth = createAsyncThunk<TUser, void, TThunkConfig>(
  'user/checkUserAuth',
  async () => {
    const response = await getUserApi();
    return response.user;
  }
);

export const loginUser = createAsyncThunk<TUser, TLoginData, TThunkConfig>(
  'user/loginUser',
  async (data) => {
    const response = await loginUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  },
  {
    condition: (_, { getState }) => !getState().user.isLoading,
  }
);

export const registerUser = createAsyncThunk<TUser, TRegisterData, TThunkConfig>(
  'user/registerUser',
  async (data) => {
    const response = await registerUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  },
  {
    condition: (_, { getState }) => !getState().user.isLoading,
  }
);

export const updateUser = createAsyncThunk<TUser, Partial<TRegisterData>, TThunkConfig>(
  'user/updateUser',
  async (data) => {
    const response = await updateUserApi(data);
    return response.user;
  },
  {
    condition: (_, { getState }) => Boolean(getState().user.user),
  }
);

export const logoutUser = createAsyncThunk('user/logoutUser', async () => {
  await logoutApi();
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
});

const initialState: TUserState = {
  user: null,
  isAuthChecked: false,
  isLoading: false,
  authRequestId: null,
  error: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
  },
  selectors: {
    selectUser: (state) => state.user,
    selectIsAuthChecked: (state) => state.isAuthChecked,
    selectUserLoading: (state) => state.isLoading,
    selectUserError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.pending, (state, action) => {
        state.isLoading = true;
        state.authRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(checkUserAuth.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.user = null;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.pending, (state, action) => {
        state.isLoading = true;
        state.authRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.error = action.error;
      })
      .addCase(registerUser.pending, (state, action) => {
        state.isLoading = true;
        state.authRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.error = action.error;
      })
      .addCase(updateUser.pending, (state, action) => {
        state.isLoading = true;
        state.authRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.authRequestId = null;
        state.error = action.error;
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.authRequestId = null;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.authRequestId = null;
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error;
      });
  },
});

export const { clearUserError } = userSlice.actions;

export const { selectUser, selectIsAuthChecked, selectUserLoading, selectUserError } =
  userSlice.selectors;
