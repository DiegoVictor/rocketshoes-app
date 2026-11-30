import { applyMiddleware, combineReducers } from 'redux';
import createSagaMiddleware from 'redux-saga';
import { all } from 'redux-saga/effects';
import { configureStore } from '@reduxjs/toolkit';
import cart from './reducers/cart';
import cartSaga from './sagas/cart';

const sagaMiddleware = createSagaMiddleware();
const enhancer = applyMiddleware(sagaMiddleware);

export const store = configureStore({
  reducer: combineReducers({
    cart,
  }),
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(sagaMiddleware),
  enhancers: getDefaultEnhancers => getDefaultEnhancers().concat(enhancer),
});

sagaMiddleware.run(function* rootSaga() {
  return yield all([cartSaga]);
});
