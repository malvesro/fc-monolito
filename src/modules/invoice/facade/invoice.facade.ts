import FindInvoiceUseCase from "../usecase/find-invoice/find-invoice.usecase";
import GenerateInvoiceUseCase from "../usecase/generate-invoice/generate-invoice.usecase";
import InvoiceFacadeInterface, {
  FindInvoiceFacadeInputDto,
  FindInvoiceFacadeOutputDto,
  GenerateInvoiceFacadeInputDto,
  GenerateInvoiceFacadeOutputDto,
} from "./invoice.facade.interface";

export type InvoiceFacadeUseCases = {
  generateInvoiceUseCase: GenerateInvoiceUseCase;
  findInvoiceUseCase: FindInvoiceUseCase;
};

export default class InvoiceFacade implements InvoiceFacadeInterface {
  constructor(private useCases: InvoiceFacadeUseCases) {}

  generate(
    input: GenerateInvoiceFacadeInputDto
  ): Promise<GenerateInvoiceFacadeOutputDto> {
    return this.useCases.generateInvoiceUseCase.execute(input);
  }

  find(input: FindInvoiceFacadeInputDto): Promise<FindInvoiceFacadeOutputDto> {
    return this.useCases.findInvoiceUseCase.execute(input);
  }
}
